"use strict"

// ============================================================================
// F-16 战隼 · 对局客户端
//
// 与平台的分工（沿用 /common/client.js 的约定，和 empire-of-the-sun、
// paths-of-glory 一致）：
//
//   header  #toolbar   模块自己的按钮（这里放三个展示区面板开关）
//           #prompt    提示文字，由 on_prompt() 提供
//           #actions   操作按钮，由本模块填充
//   aside   #roles     平台填充角色卡
//           #turn_info 本模块填充回合进度
//           #log       平台填充战报
//   main    地图 + 算子（pan/zoom 由平台接管）
//   footer  #status    状态条
// ============================================================================

let status_line = null
let map_canvas = null
let static_map_layout = null
let rendered_map_key = null
let rendered_map_model = null
let action_panel = null

// ---------------------------------------------------------------------------
// 地图
// ---------------------------------------------------------------------------

function normalizeMapLayout(layout) {
    if (!Array.isArray(layout) || layout.length === 0)
        return ["A"]
    return layout.map((entry, index) =>
        typeof entry === "string" ? entry : (entry && entry.id) || String.fromCharCode(65 + index))
}

// 指北针。规则书 2.0 节：地图左上角，表示机头方向时使用它的数值。
// 用线稿版（透明底），叠在格网上仍能看清底下的格号。
function addCompass(model, container) {
    const svg = container && container.querySelector ? container.querySelector("svg") : null
    if (!svg || svg.querySelector("image.map-compass"))
        return
    const size = 62
    const image = document.createElementNS("http://www.w3.org/2000/svg", "image")
    image.setAttribute("class", "map-compass")
    image.setAttribute("href", "images/sky/compass.png")
    image.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", "images/sky/compass.png")
    image.setAttribute("x", String(model.padding + 2))
    image.setAttribute("y", String(model.padding + 6))
    image.setAttribute("width", String(size))
    image.setAttribute("height", String(size))
    image.setAttribute("preserveAspectRatio", "xMidYMid meet")
    svg.appendChild(image)
}

// ---------------------------------------------------------------------------
// 自动把视野滚到"当前在动的那架飞机"
//
// 三张图竖着拼起来总高 2230px，而可视区只有 800 多 —— 不滚动就只看得见地图 A。
// 部署在地图 B/C 的飞机、或者落在地图下方的飞机，玩家会以为"根本没渲染出来"。
// 只在"当前飞机换了"的时候滚一次，不去抢玩家自己的滚动位置。
// ---------------------------------------------------------------------------
let focus_key = null

function focusCurrentAircraft() {
    const main = document.querySelector("main")
    if (!main || !rendered_map_model || typeof view === "undefined" || !view)
        return
    if (!Array.isArray(view.aircraft))
        return
    const unit = view.aircraft.find(a => a.id === view.currentAircraftId)
    if (!unit)
        return
    const key = String(unit.id) + "/" + String(view.phase)
    if (key === focus_key)
        return

    let svg = map_canvas
    if (svg && svg.tagName && svg.tagName.toLowerCase() !== "svg")
        svg = svg.querySelector("svg")
    if (!svg)
        return

    // 不去猜"逻辑坐标 x 缩放"的公式，直接量真实 DOM 的位置 ——
    // 地图是三张图竖着拼的，行高、错位、缩放方式任何一个变了，手算都会错。
    let boxes = []
    const unitEl = svg.querySelector('g.unit[data-unit="' + unit.id + '"]')
    if (unitEl)
        boxes = [unitEl.getBoundingClientRect()]
    else
        boxes = [...svg.querySelectorAll(".numbered-hex.hex_target")].map(g => g.getBoundingClientRect())
    if (!boxes.length)
        return

    focus_key = key
    let top = Infinity, bottom = -Infinity
    for (const b of boxes) { if (b.width <= 0 && b.height <= 0) continue; top = Math.min(top, b.top); bottom = Math.max(bottom, b.bottom) }
    if (!Number.isFinite(top) || !Number.isFinite(bottom))
        return

    const mainRect = main.getBoundingClientRect()
    // 悬浮操作面板压在 main 底部，它是"看不见的区域"
    const bar = document.getElementById("action_bar")
    const barRect = bar && !bar.hidden ? bar.getBoundingClientRect() : null
    const limitTop = mainRect.top + 6
    const limitBottom = barRect && barRect.top > mainRect.top ? barRect.top - 8 : mainRect.bottom - 6
    const room = Math.max(80, limitBottom - limitTop)
    const span = bottom - top

    // 放得下就整体居中；放不下就把**最下面那一行**顶到面板上方 ——
    // 部署格就在地图的上/下边缘，下边缘那些格必须能看见、能点。
    const desiredTop = span <= room ? limitTop + (room - span) / 2 : limitBottom - span
    const delta = top - desiredTop
    if (Math.abs(delta) < 2)
        return
    main.scrollTop = Math.max(0, Math.round(main.scrollTop + delta))
}
function renderMapLayout(layout) {
    if (!map_canvas)
        map_canvas = document.getElementById("map_canvas")
    if (!map_canvas || typeof F16MapRenderer === "undefined")
        return
    const mapIds = normalizeMapLayout(layout)
    const key = mapIds.join("|")
    if (key === rendered_map_key)
        return
    const model = F16MapRenderer.renderMap(mapIds, map_canvas)
    rendered_map_key = key
    rendered_map_model = model
    // 地图上自带的那个小指北针不再画了：右下角常驻的 #compass 用的是同一张官方线稿，
    // 地图上再叠一个既重复、又会随地图滚走。addCompass 保留在这里以备需要。
    applyMapSize(model)
    renderUnitLayer()
    renderTrailLayer()
}

// 把地图的逻辑尺寸交给平台。
//
// 平台的 client.js 用 main.dataset.mapWidth/mapHeight 做缩放与适配计算，
// 并暴露了全局的 update_map_size(w, h) 作为模块侧入口。
// #map / #mapwrap 还需要显式像素尺寸（参照 paths-of-glory 的写法）：
// #map 会被 flex 压扁，量不到尺寸时适配判定恒假，地图只能露出一角。
function applyMapSize(model) {
    if (!model || !Number.isFinite(model.width) || !Number.isFinite(model.height))
        return
    const map = document.getElementById("map")
    const wrap = document.getElementById("mapwrap")
    if (map) {
        map.style.width = model.width + "px"
        map.style.height = model.height + "px"
    }
    if (wrap) {
        wrap.style.width = model.width + "px"
        wrap.style.height = model.height + "px"
    }
    if (typeof update_map_size !== "function")
        return

    update_map_size(model.width, model.height)

    // 地图尺寸变了就重新选一次适配方式。
    //
    // 为什么不能只认"首次"：模块会先用 static_view 的 mapLayout 渲染一次
    // （可能只有 1 张图），随后收到 state 再用真实 mapLayout 重渲染
    // （巴基斯坦/后卫行动是 A+B+C 三张，高约 2330px）。若沿用单图算出的
    // 缩放，长图会被压到 0.28 倍，六角格编号完全看不清。
    //
    // 为什么需要补这一步：client.js 初始化早于地图绘制，它读到的 map_h 是 0，
    // 自动适配判定（map_h > clientHeight）恒假，于是地图以 1:1 显示、右半边被切。
    const fit_key = model.width + "x" + model.height
    if (!wrap || wrap.dataset.fitted_size === fit_key)
        return
    wrap.dataset.fitted_size = fit_key

    // ★ 玩家自己调过缩放就不要再自动选适配。
    //
    // 这里原来会无条件把 wrap.dataset.fit 覆盖成 "width"/"both"，
    // 而动作条高度一变（部署时每换一个阶段都会变）上面的
    // `delete wrap.dataset.fitted_size` 就会把这段逻辑重新触发一次 ——
    // 结果：玩家 Ctrl+滚轮放大后点地图摆子，fit 被改回 "both"，
    // 有效缩放变成 zoom × fitScale，地图"跳"一下。
    // 手动缩放时 disable_map_fit() 已经把 fit 置成 "none" 且清了 localStorage，
    // 所以下面 `saved` 是空的，拦不住 —— 只能在这里显式跳过。
    const zoomInner = document.getElementById("pan_zoom_main")
    if (zoomInner && Number(zoomInner.dataset.scale) !== 1)
        return

    let saved = null
    try {
        const title = (typeof params !== "undefined" && params && params.title_id) ? params.title_id : "f16-rtt"
        saved = localStorage.getItem(title + "/map-fit")
    } catch (error) { /* 隐私模式下 localStorage 可能不可用 */ }
    if (saved)
        return

    const scroller = document.querySelector("main")
    if (!scroller)
        return
    if (model.width <= scroller.clientWidth && model.height <= scroller.clientHeight)
        return

    // 选择适配方式：
    //   单张地图（A 图，1120x833）            -> both，整图一眼看全；
    //   多张地图纵向叠放（A+B+C，1120x2330）   -> width，
    //     否则整图适配会把缩放压到 0.28 倍，六角格编号根本看不清；
    //     按宽度适配后格子仍可读，纵向滚动浏览。
    //
    // 判据用"高宽比"而不是"两个方向的可用缩放比较"：
    // 后者只看可视区比例，Korea 单图（可视区 890x376）会算出
    // scale_y(0.451) < scale_x(0.795)*0.6 = 0.477，于是误判成"按宽度"，
    // 地图被撑成 890x662 塞进 376px 高的容器 —— **底部被裁，落在下面的算子看不见**。
    // 单图的高宽比是 0.74，三图是 2.08，用 1.5 一刀切干净。
    const tall = model.height / model.width > 1.5
    wrap.dataset.fit = tall ? "width" : "both"
    if (typeof update_zoom === "function")
        update_zoom()
}

// 飞机算子层。数据来自 view.aircraft，坐标是逻辑轴向 {q,r}。
function renderUnitLayer() {
    if (!rendered_map_model || typeof F16MapUnits === "undefined")
        return
    if (typeof view === "undefined" || !view || !Array.isArray(view.aircraft))
        return
    // 本回合已行动过的单位：initiativeOrder 里排在当前单位之前的
    const order = Array.isArray(view.initiativeOrder) ? view.initiativeOrder : []
    const current = view.currentAircraftId
    const pos = order.indexOf(current)
    const spent = pos > 0 ? order.slice(0, pos) : []

    // 移动中的那一架要用**进行中的位置**画，而不是 unit.position。
    //
    // unit.position 只在移动结束（commitPlan）时才写入；移动过程中位置在
    // view.movement.position / .heading / .altitude 里。
    // 不读它的话，玩家点"向前移动"算子纹丝不动，一直到最后一步才瞬移 —— 看起来就是"动不了"。
    const units = view.aircraft.map(unit => {
        const plan = view.movement
        if (!plan || plan.aircraftId !== unit.id)
            return unit
        return Object.assign({}, unit, {
            position: plan.position || unit.position,
            heading: Number.isInteger(plan.heading) ? plan.heading : unit.heading,
            altitude: Number.isInteger(plan.altitude) ? plan.altitude : unit.altitude,
            flightStateId: plan.flightStateId || unit.flightStateId
        })
    })

    try {
        F16MapUnits.renderUnits(units, rendered_map_model, map_canvas, {
            selectedId: current,
            spentIds: spent
        })
    } catch (error) {
        if (typeof console !== "undefined")
            console.warn("renderUnitLayer failed: " + (error && error.message))
    }
    renderHudLayer()
}

// ---------------------------------------------------------------------------
// 展示区面板（飞机 / 高度 / 操作）—— 规则 5.0 的三张表
//
// 三个面板都渲染 view.aircraft 的**全部**单位（双方都在里面），
// 所以玩家能同时看到自己和对面的飞机、高度、弹药。
// ---------------------------------------------------------------------------

const ALT_MIN = 0
const ALT_MAX = 37

function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, ch => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[ch])
}

function sideLabel(owner) {
    return owner === "Blue" ? "蓝" : owner === "Red" ? "红" : String(owner || "?")
}

function sideClass(owner) {
    return "side-" + String(owner || "").toLowerCase()
}

function aircraftName(aircraft) {
    const names = aircraft.name || {}
    return names.zh || names.en || aircraft.aircraftTypeId || "?"
}

function aircraftNameShort(aircraft) {
    const names = aircraft.name || {}
    return names.en || aircraft.aircraftTypeId || "?"
}

// 逻辑坐标 -> 纸面格号。越界（已飞出地图）返回提示文字而不是抛错。
//
// ★ 一定要带图号（A0118 这种）。
//   规则 3.1 是三张相同的地图，各自从 0101 编到 2918 ——
//   光写 "0118" 分不清是 A 图还是 B 图，而实物地图上也没印图号，
//   所以"哪张图"必须在报给玩家的文字里说清楚。
function aircraftHex(aircraft) {
    if (!aircraft.position)
        return "未部署"
    if (typeof F16MapGeometry === "undefined")
        return "?"
    try {
        const paper = F16MapGeometry.logicalToPaperHex(aircraft.position)
        // 棋盘只有 mapLayout.length 张图，logicalToPaperHex 却会一路往下推，
        // 把棋盘外的落点算成一张根本不存在的图（「D1505」）—— 玩家会以为漏画了一张
        const mapCount = (typeof view !== "undefined" && view && Array.isArray(view.mapLayout))
            ? view.mapLayout.length : 0
        if (mapCount > 0 && paper.mapIndex >= mapCount)
            return "界外"
        return String.fromCharCode(65 + paper.mapIndex) + paper.code
    } catch (error) {
        return "界外"
    }
}

function aircraftStateText(aircraft) {
    if (aircraft.crashed) return "坠毁"
    // status 也要认：脱离的单位两个字段现在会一起写，但老存档/边界兜底路径
    // 可能只写了 status —— 两个都看一眼，才不会把已经飞出去的飞机显示成「正常」
    if (aircraft.exited || aircraft.status === "exited") return "飞出"
    if (aircraft.damageState === "damaged" || aircraft.status === "damaged") return "受损"
    if (!aircraft.deployed) return "待部署"
    return "正常"
}

function openPanel(key) {
    const dropdown = document.getElementById("panel_dropdown")
    if (!dropdown)
        return
    const button = document.querySelector('#toolbar button[data-panel="' + key + '"]')
    const already = !dropdown.hidden && button && button.classList.contains("active")
    if (already) {
        dropdown.hidden = true
        for (const b of document.querySelectorAll("#toolbar .panel_btn"))
            b.classList.remove("active")
        return
    }
    dropdown.hidden = false
    for (const b of document.querySelectorAll("#toolbar .panel_btn"))
        b.classList.toggle("active", b.dataset.panel === key)
    for (const page of document.querySelectorAll("#panel_body .panel_page"))
        page.classList.toggle("active", page.id === "panel_" + key)
}

// 放大镜按钮（平台 client.js 的 toggle_zoom）。
//
// 平台那个实现在**手动缩放状态下**会先把比例打回 1（zoom_to(1)），
// 玩家的缩放就没了 —— 点一下按钮地图跳回原大小，很难受。
// 而且它的 shift 是"先回 1，再点才循环适配"，两件事混在一个按钮里。
//
// 这里改成：**循环适配，但不动玩家的缩放**。
//   没手动缩放时 -> 沿用平台行为（也能拿到它的 localStorage 记忆）
//   有手动缩放时 -> 只切 mapwrap.dataset.fit，再用 update_map_size 应用
//
// 用**捕获阶段的委托**而不是给按钮赋 onclick：
// #zoom_button 是平台在 client.js 里动态 add_icon_button 出来的，
// 模块 on_init 那一刻它还不存在。委托跟创建时机无关，也不需要重试。
//
// update_map_size(w, h) 是 client.js 里唯一暴露到全局的适配入口
//（它是隐式全局赋值，不像 update_zoom 被 var 关在作用域里）。
const FIT_CYCLE = ["none", "width", "both"]

function bindZoomButton() {
    document.addEventListener("click", event => {
        const target = event.target
        const button = target && target.closest ? target.closest("#zoom_button") : null
        if (!button) return
        const wrap = document.getElementById("mapwrap")
        const inner = document.getElementById("pan_zoom_main")
        const model = rendered_map_model
        if (!wrap || !model) return
        const zoomed = inner && Number(inner.dataset.scale) !== 1
        if (!zoomed) return                        // 没手动缩放 -> 让平台自己处理
        event.stopPropagation()
        event.stopImmediatePropagation()
        const current = FIT_CYCLE.includes(wrap.dataset.fit) ? wrap.dataset.fit : "none"
        wrap.dataset.fit = FIT_CYCLE[(FIT_CYCLE.indexOf(current) + 1) % FIT_CYCLE.length]
        try {
            const title = (typeof params !== "undefined" && params && params.title_id) ? params.title_id : "f16-rtt"
            localStorage.setItem(title + "/map-fit", wrap.dataset.fit)
        } catch (error) { /* 隐私模式下 localStorage 可能不可用 */ }
        if (typeof update_map_size === "function")
            update_map_size(model.width, model.height)
    }, true)
}

function bindPanelButtons() {
    for (const button of document.querySelectorAll("#toolbar .panel_btn"))
        button.onclick = () => openPanel(button.dataset.panel)

    const altitudeToggle = document.getElementById("altitude_toggle")
    if (altitudeToggle) {
        altitudeToggle.onclick = () => {
            const strip = document.getElementById("altitude_strip")
            if (!strip) return
            const hidden = strip.classList.toggle("hidden")
            altitudeToggle.classList.toggle("active", !hidden)
            // 原来这里调 update_zoom()，但那个名字在 client.js 里是作用域私有的
            // （window.update_zoom 是 undefined），typeof 判定恒假，从来没执行过。
            // 高度表在侧栏、不占 main 的可用宽高，本来也不需要重新适配，直接删掉。
        }
    }

}

// ---------------------------------------------------------------------------
// 航迹图层：每架飞机保留最近两次移动的路径，画成折线
// ---------------------------------------------------------------------------

let trails_visible = false

function renderTrailLayer() {
    if (!rendered_map_model || typeof F16MapUnits === "undefined")
        return
    let svg = map_canvas
    if (svg && svg.tagName && svg.tagName.toLowerCase() !== "svg")
        svg = svg.querySelector("svg")
    if (!svg)
        return
    let layer = svg.querySelector("g.trail-layer")
    if (!layer) {
        layer = document.createElementNS("http://www.w3.org/2000/svg", "g")
        layer.setAttribute("class", "trail-layer")
    }
    // 航迹必须压在六角格网**之上**、算子**之下**：
    //   原来 insertBefore(layer, svg.firstChild) 把它塞在最底层，
    //   被天空底图和格网盖住 —— 这就是"开了航迹也看不清"的原因。
    const unitLayerForTrail = svg.querySelector("g.unit-layer")
    if (unitLayerForTrail) {
        if (layer.nextSibling !== unitLayerForTrail)
            svg.insertBefore(layer, unitLayerForTrail)
    } else if (layer.parentNode !== svg || layer !== svg.lastChild) {
        svg.appendChild(layer)
    }
    layer.replaceChildren()
    if (!trails_visible)
        return
    if (typeof view === "undefined" || !view || !Array.isArray(view.aircraft))
        return

    for (const unit of view.aircraft) {
        const trails = Array.isArray(unit.trails) ? unit.trails : []
        trails.forEach((trail, index) => {
            const points = []
            const push = (position) => {
                if (!position) return
                try {
                    const center = F16MapUnits.unitCenter(rendered_map_model, position)
                    points.push(center.x.toFixed(1) + "," + center.y.toFixed(1))
                } catch (error) { /* 越界点跳过 */ }
            }
            push(trail.from)
            for (const step of (trail.path || [])) push(step)
            push(trail.to)
            if (points.length < 2) return
            const stateClass = (index === trails.length - 1 ? " latest" : " older")
            // 先画一条更粗的浅色底，再叠本色：天空底图明暗不均，
            // 单色线在亮云上会糊掉。两层线视觉上等于给航迹加了描边。
            const halo = document.createElementNS("http://www.w3.org/2000/svg", "polyline")
            halo.setAttribute("class", "trail_halo" + stateClass)
            halo.setAttribute("points", points.join(" "))
            layer.appendChild(halo)
            const line = document.createElementNS("http://www.w3.org/2000/svg", "polyline")
            line.setAttribute("class", "trail " + sideClass(unit.owner) + stateClass)
            line.setAttribute("points", points.join(" "))
            layer.appendChild(line)
            const last = points[points.length - 1].split(",")
            const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle")
            dot.setAttribute("class", "trail_dot " + sideClass(unit.owner))
            dot.setAttribute("cx", last[0])
            dot.setAttribute("cy", last[1])
            dot.setAttribute("r", "4.5")
            layer.appendChild(dot)
        })
    }
}

// --- 飞机面板：每架一条，双方都列 ---
function renderAircraftPanel(list, current) {
    const page = document.getElementById("panel_aircraft")
    if (!page)
        return
    const order = ["Blue", "Red"]
    const owners = order.concat(list.map(a => a.owner).filter(o => order.indexOf(o) < 0))
    const groups = []
    for (const owner of owners) {
        const units = list.filter(a => a.owner === owner)
        if (!units.length)
            continue
        const rows = units.map(a => {
            const cls = "ac_chip " + sideClass(a.owner) +
                (a.id === current ? " current" : "") +
                (a.crashed || a.exited || a.status === "exited" ? " gone" : "") +
                (a.damageState === "damaged" || a.status === "damaged" ? " damaged" : "")
            const heading = (a.heading === null || a.heading === undefined) ? "—"
                : (typeof F16MapGeometry !== "undefined" ? F16MapGeometry.internalHeadingToPaper(a.heading) : a.heading)
            return '<span class="' + cls + '">' +
                '<b class="ac_no">' + (a.id + 1) + '</b>' +
                '<span class="ac_name">' + escapeHtml(aircraftName(a)) + '</span>' +
                '<span class="ac_hex">' + escapeHtml(aircraftHex(a)) + '</span>' +
                '<span class="ac_alt">高 ' + (a.altitude === null || a.altitude === undefined ? "—" : a.altitude) + '</span>' +
                '<span class="ac_hdg">向 ' + heading + '</span>' +
                '<span class="ac_state">' + escapeHtml(aircraftStateText(a)) + '</span>' +
                '</span>'
        }).join("")
        groups.push('<div class="ac_group ' + sideClass(owner) + '">' +
            '<span class="ac_side">' + sideLabel(owner) + '</span>' + rows + '</div>')
    }
    page.innerHTML = groups.join("") || '<span class="panel_empty">暂无飞机单位</span>'
}

// --- 操作面板：规则 5.1 的武装位置表，每机 C / HS / RH 三个框 ---
function renderArmamentPanel(list, current) {
    const page = document.getElementById("panel_armament")
    if (!page)
        return
    const order = ["Blue", "Red"]
    const owners = order.concat(list.map(a => a.owner).filter(o => order.indexOf(o) < 0))
    const blocks = []
    for (const owner of owners) {
        const units = list.filter(a => a.owner === owner)
        if (!units.length)
            continue
        const rows = units.map(a => {
            const ammo = a.ammo || {}
            const cls = "am_row" + (a.id === current ? " current" : "") +
                (a.crashed || a.exited || a.status === "exited" ? " gone" : "")
            const cell = (value, kind) => {
                const v = (value === null || value === undefined) ? 0 : value
                return '<span class="am_box ' + kind + (v > 0 ? "" : " empty") + '">' + v + '</span>'
            }
            return '<div class="' + cls + '">' +
                '<span class="am_no ' + sideClass(a.owner) + '">' + sideLabel(a.owner) + (a.id + 1) + '</span>' +
                '<span class="am_name">' + escapeHtml(aircraftNameShort(a)) + '</span>' +
                cell(ammo.gun, "gun") + cell(ammo.hs, "hs") + cell(ammo.rh, "rh") +
                '</div>'
        }).join("")
        blocks.push('<div class="am_block ' + sideClass(owner) + '">' +
            '<div class="am_head"><span class="am_no">' + sideLabel(owner) + '</span>' +
            '<span class="am_name">机型</span>' +
            '<span class="am_box gun">C</span><span class="am_box hs">HS</span><span class="am_box rh">RH</span>' +
            '</div>' + rows + '</div>')
    }
    page.innerHTML = blocks.join("") || '<span class="panel_empty">暂无飞机单位</span>'
}

// ---------------------------------------------------------------------------
// 辅助表（规则书 7.0 游戏进程 / 12.0 机炮 / 14.0 导弹）
// ---------------------------------------------------------------------------

// 编号交给 <ol> 生成，标题里不要再写 "1."，否则会出现 "1. 1. xxx"
// 编号交给 <ol> 生成，标题里不要再写 "1."
const GAME_FLOW = [
    ["行动顺序决定", "按高度与机型决定本回合各单位行动顺序", "规则 8.0"],
    ["移动飞行状态标记", "在飞行状态表上把标记横/纵移最多 2 格", "规则 9.0"],
    ["飞机移动", "依性能卡消耗移动力、改变高度层、回旋", "规则 10.0"],
    ["特殊机动", "殷麦曼回旋 / 分裂S / 侧舵滚转", "规则 11.0"],
    ["机炮攻击", "移动结束瞬间，对正前方 2 格内的敌机开火", "规则 12.0"],
    ["RH 导弹", "发射雷达制导导弹并做导引判定", "规则 14.2"],
    ["HS 导弹", "移动结束瞬间发射红外制导导弹", "规则 14.1"],
    ["回合结束", "翻回高度标记，进入下一回合", ""]
]

// 判定表里的方位与导弹类别是英文键，翻成中文
const ASPECT_LABEL = { front: "前方", rear_side: "后方侧面", rear: "后方" }
const MISSILE_CLASS_LABEL = {
    us_early: "美制早期", us_mature: "美制后期", ussr: "苏制", france: "法制"
}

function aspectLabel(a) {
    return ASPECT_LABEL[a] || a
}

function missileClassLabel(c) {
    return MISSILE_CLASS_LABEL[c] || c
}

// ---------------------------------------------------------------------------
// 方位示意图
//
// 规则 11.0(2-3) 把飞机的相对方位分成四个区域。判定**不是**看"相邻那一圈"，
// 而是看从本机到目标的那条**六角射线**落在哪个方向 —— 所以区域是一整个扇形，
// 一直延伸到底图边缘。规则书里那张图就是这么画的（大片色块向外铺开）。
//
// 之前这里只画了周围一周 6 格，玩家容易以为"只有贴着的那一格才算前方"。
// 现在画 3 圈，颜色按扇形铺开，和书上一致。
//
// 六方向向量与 map-geometry 的 DIRECTION_VECTORS 一致，heading 0 朝上。
// ---------------------------------------------------------------------------

const HEX_S = 26

// ★ 六方向向量**不在这里抄一份**，直接用 map-geometry 的表。
//
// 原来这里是硬抄的，而且抄的是 2026-10-15 修正**之前**的旧镜像集合 ✗
// 那次我改了 map-geometry 的 DIRECTION_VECTORS（四个斜向左右颠倒），
// play.js 这份副本没跟着改 —— 于是方位示意图上：
//   东北 画到了左上、东南 画到了左下、西南 画到了右下、西北 画到了右上，
// 玩家看到的"前后扇形"整个是镜像的 ✗
//
// map-geometry.js 在 play.html 里就加载了（全局 F16MapGeometry），
// 直接引用即可，从此不可能再各说各话。
const ASPECT_DIRECTIONS = (typeof F16MapGeometry !== "undefined" && F16MapGeometry.DIRECTION_VECTORS)
    ? F16MapGeometry.DIRECTION_VECTORS.map(v => ({ q: v.q, r: v.r }))
    : [{ q: 0, r: -1 }, { q: -1, r: 0 }, { q: -1, r: 1 }, { q: 0, r: 1 }, { q: 1, r: 0 }, { q: 1, r: -1 }]

function hexPoints(cx, cy, scale) {
    const s = HEX_S * (scale || 1)
    const pts = []
    for (let k = 0; k < 6; k++) {
        const ang = Math.PI / 3 * k
        pts.push((cx + s * Math.cos(ang)).toFixed(1) + "," + (cy + s * Math.sin(ang)).toFixed(1))
    }
    return pts.join(" ")
}

// 平顶六角形的轴向坐标 -> 像素。
// 规则书里 heading 0 画成"正上"，所以 y 取正方向。
function axialToPixel(q, r, cx, cy) {
    // ★ x 的符号不能随便定。地图渲染器里 column = -q，**列 01 画在最左**，
    //   所以 q 越大越靠左 —— 这里原来写的是 +，等于把这张图和地图水平镜像了 ✗
    //   结果：图上标"东北"的格子在左边，而引擎算出来的方位在右边，两边打架 ✗
    //   现在和 modules/gun-combat.js 的 rayDirection 用完全相同的换算式。
    return { x: cx - 1.5 * HEX_S * q, y: cy + Math.sqrt(3) * HEX_S * (r + q / 2) }
}

// 从中心出发、落在第 direction 条射线上的第 step 格
function rayHex(direction, step) {
    const v = ASPECT_DIRECTIONS[direction]
    return { q: v.q * step, r: v.r * step }
}

function aspectOfDirection(direction, heading) {
    const relative = (direction - heading + 6) % 6
    if (relative === 0) return "front"
    if (relative === 1 || relative === 5) return "front_side"
    if (relative === 2 || relative === 4) return "rear_side"
    return "rear"
}

const ASPECT_CLASS = {
    front: "az_front", front_side: "az_front_side",
    rear_side: "az_rear_side", rear: "az_rear", none: "az_none"
}

// 一张方位图。
//   mode "gun"     —— 从**目标机**的朝向看：攻击是从哪个区域打过来的（规则 12.2-4）
//   mode "missile" —— 从**攻击机**的朝向看：目标必须落在自己的前方区域（规则 14.1/14.2）
// 角度 -> 扇区号（0=北/前方 1=东北 2=东南 3=南/后方 4=西南 5=西北）。
// 和 modules/gun-combat.js 的 rayDirection **同一条规则**：
// 正好落在分割线上时（30°/90°/…/330°），按**区域更靠前**的一侧算 ——
// 所以正前方那条线上的格子归"前方"，而不是"前侧" ✓
function aspectSectorOf(deg) {
    const x = ((deg % 360) + 360) % 360 / 60
    const base = Math.floor(x)
    const frac = x - base
    if (frac < 0.5 - 1e-9) return base % 6
    if (frac > 0.5 + 1e-9) return (base + 1) % 6
    return base <= 2 ? base : (base + 1) % 6
}

function renderAspectDiagram(mode) {
    // ------------------------------------------------------------------
    // 规则 4.1(4)「飞机单位的方位」
    //
    // **每个六角格整体涂成一个颜色** —— 这是这张图要表达的东西 ✓
    // 区域由「格心相对飞机的方位角」决定：
    //   每 60° 一个扇区，六个扇区归到四个名字；
    //   正好压在分割线（30°/90°/…/330°）上的格子，一律算**更靠前**的那一侧。
    //
    // 判据和引擎 modules/gun-combat.js 的 rayDirection **同一个函数逻辑**，
    // 所以这张图就是「引擎会怎么判」的说明书 ✓
    //
    // ★ 之前走过一次弯路：把扇形画成光滑圆弧（几何上忠实于原图的直线），
    //   但那样"哪个格子归谁"就看不出来了 ✗ 用户要的是**逐格涂色** ✓
    // ------------------------------------------------------------------
    const cx = 190, cy = 190
    const RANGE = 5
    const highlight = mode === "missile" ? ["front"] : ["front", "front_side", "rear_side", "rear"]

    // 格心相对飞机的方位角（正上方为 0，顺时针为正）
    const angleOf = (q, r) => {
        const dx = -q * 1.5
        const dy = (r + q / 2) * Math.sqrt(3)
        return (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360
    }

    let html = '<div class="aspect_wrap"><svg class="aspect_svg" viewBox="0 0 380 380" role="img">'

    // 收集范围内的格子，由外向内画（中心最后盖）
    const cells = []
    for (let q = -RANGE; q <= RANGE; q++)
        for (let r = -RANGE; r <= RANGE; r++) {
            if (Math.abs(q + r) > RANGE) continue
            const { x, y } = axialToPixel(q, r, cx, cy)
            const d = Math.hypot(x - cx, y - cy)
            if (d > 176) continue
            cells.push({ q, r, x, y, d })
        }
    cells.sort((a, b) => b.d - a.d)

    // ① 每个格子整体涂色
    const onLine = []
    for (const cell of cells) {
        const deg = angleOf(cell.q, cell.r)
        const sector = aspectSectorOf(deg)
        const zone = aspectOfDirection(sector, 0)
        const cls = highlight.includes(zone) ? ASPECT_CLASS[zone] : "az_none"
        html += '<polygon class="aspect_hex ' + cls + '" points="' + hexPoints(cell.x, cell.y) + '"/>'
        // 记下"压在分割线上"的格子，稍后加点标记
        const xx = deg / 60
        if (Math.abs(xx - Math.round(xx)) > 0.5 - 1e-6 && cell.d > 1) onLine.push({ ...cell, zone })
    }

    // ② 中心：机头朝上
    html += '<polygon class="aspect_hex az_center" points="' + hexPoints(cx, cy) + '"/>'
    html += '<path class="aspect_nose" d="M ' + cx + ' ' + (cy - 13) + ' L ' + (cx - 6) + ' ' + (cy + 7) +
        ' L ' + cx + ' ' + (cy + 2) + ' L ' + (cx + 6) + ' ' + (cy + 7) + ' Z"/>'

    // ③ 压在分割线上的格子：点出来，让玩家一眼看到哪些是"边界格"
    html += '<g class="aspect_on_line">'
    for (const cell of onLine)
        html += '<circle class="aspect_dot ' + ASPECT_CLASS[cell.zone] + '" cx="' + cell.x.toFixed(1) +
            '" cy="' + cell.y.toFixed(1) + '" r="4.5"/>'
    html += '</g>'

    // ④ 标签：放在该扇区第 2 圈那一格上
    const label = (sector, text) => {
        const { q, r } = rayHex(sector, 2)
        const { x, y } = axialToPixel(q, r, cx, cy)
        return '<text class="aspect_label" x="' + x.toFixed(1) + '" y="' + (y + 4).toFixed(1) + '">' + text + '</text>'
    }
    if (mode === "gun") {
        html += label(0, "前方")
        html += label(1, "前侧")
        html += label(5, "前侧")
        html += label(2, "后侧")
        html += label(4, "后侧")
        html += label(3, "后方")
    } else {
        // ★ 只画本机是不够的 ✗ —— 发射 HS 要**同时**满足两条（规则 14.1(1)）：
        //     a) 目标在本机的**前方区域**
        //     b) 本机在目标的**后方区域**  （也就是要咬住对方尾巴）
        //
        //   a 只看本机朝向，b 取决于**目标朝哪** —— 所以图里必须画出目标机的朝向，
        //   否则玩家会以为"只要进了前方区就能发射" ✗
        //
        // 在同一个前方扇形里摆两架目标机，对照最直接：
        //   上面那架背对我（尾巴朝我）-> a ✓ b ✓ 可打
        //   下面那架面对我（机头朝我）-> a ✓ b ✗ 打不了
        html += label(1, "不满足条件 a")
        html += label(5, "不满足条件 a")
        html += label(2, "不满足条件 a")
        html += label(3, "不满足条件 a")
        html += label(4, "不满足条件 a")

        const icon = (q, r, away, text) => {
            const { x, y } = axialToPixel(q, r, cx, cy)
            // 机头朝上 = 背对我；机头朝下 = 面对我
            const nose = away
                ? 'M ' + x + ' ' + (y - 15) + ' L ' + (x - 7) + ' ' + (y + 8) + ' L ' + x + ' ' + (y + 2) +
                  ' L ' + (x + 7) + ' ' + (y + 8) + ' Z'
                : 'M ' + x + ' ' + (y + 15) + ' L ' + (x - 7) + ' ' + (y - 8) + ' L ' + x + ' ' + (y - 2) +
                  ' L ' + (x + 7) + ' ' + (y - 8) + ' Z'
            return '<circle class="aspect_core" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="14"/>' +
                '<path class="aspect_nose" d="' + nose + '"/>' +
                '<text class="aspect_mark ' + (away ? "ok" : "no") + '" x="' + x.toFixed(1) +
                '" y="' + (y + 30).toFixed(1) + '">' + text + '</text>'
        }
        // 两架拉开放同一列上，标签才不会挤在一起 ✗
        html += icon(0, -2, true, "背对我 → 可发射")
        html += icon(0, -4, false, "面对我 → 不可发射")
    }
    html += '</svg>'

    const legend = mode === "gun"
        ? [["az_front", "前方"], ["az_front_side", "前方侧面（性能卡没有这一栏）"],
           ["az_rear_side", "后方侧面"], ["az_rear", "后方"]]
        : [["az_front", "条件 a：目标在本机前方区域"], ["az_none", "不满足条件 a"]]
    html += '<div class="aspect_legend">'
    for (const item of legend)
        html += '<span class="aspect_chip ' + item[0] + '"></span><span class="aspect_legend_text">' + item[1] + '</span>'
    if (mode === "gun")
        html += '<span class="aspect_dot_legend"></span>' +
            '<span class="aspect_legend_text">实心点 = 正好压在分割线上的格子 —— 它的颜色就是它归属的区域' +
            '（规则：<b>一律算「更靠前」的那一侧</b>）</span>'
    html += '</div>'

    // 图上那层六角网格是**底图**：分界线会直接切过格子，
    // 这正是规则书原图的样子（书里就有一格是半绿半棕的）。
    // 之前画成三圈离散格子，看着像"只有探出去的那几格才算前方" ✗
    if (mode === "gun")
        html += '<div class="aspect_note">区域是从飞机出发的 <b>60° 扇形</b>，边界是<b>直线</b>，会直接切过六角格。' +
            '判定看目标在哪块扇形里；<b>正好压在分割线上的格子，一律算「更靠前」的那一侧</b> —— ' +
            '图上用实心点标出，点的颜色就是它归属的区域。</div>'
    else
        html += '<div class="aspect_note">' +
            '<b>发射 HS 导弹要同时满足两条</b>（规则 14.1(1)）：' +
            '<b>a</b> 目标在本机的<b>前方区域</b>（绿色扇形）；' +
            '<b>b</b> 本机在目标的<b>后方区域</b> —— 要咬住对方尾巴。<br>' +
            '所以<b>不是进了前方区就能打</b> ✗ 同一个扇形里的两架目标机：' +
            '<b class="no_t">机头朝我</b>的（图中上面那架）a ✓ 但 b ✗ <b>打不出去</b>；' +
            '<b class="ok_t">尾巴朝我</b>的（图中下面那架）a ✓ b ✓ <b>可以发射</b>。<br>' +
            '（海鹞 / Su-27 这类全向发射的机型不受 b 限制，但不在后方区发射要吃 <b>+3</b> 修正。）</div>'
    html += '</div>'
    return html
}

// 机炮等级 A-G 对应哪些机型。规则 12.2-3：机炮种类标在性能卡的机炮栏旁。
function gunClassAircraft() {
    const cards = (typeof aircraft_cards !== "undefined" && Array.isArray(aircraft_cards)) ? aircraft_cards : []
    const map = {}
    for (const card of cards) {
        const cls = card.combat && card.combat.gunClass
        if (!cls) continue
        const names = card.names || {}
        ;(map[cls] = map[cls] || []).push(names.zh || card.id)
    }
    return map
}

function rangeLabel(range) {
    // max 为 null 表示开区间（"31 及以上"）
    if (range.max === null || range.max === undefined)
        return String(range.min) + "+"
    return range.min === range.max ? String(range.min) : range.min + "-" + range.max
}

function collectRanges(lists) {
    const seen = new Map()
    for (const list of lists) {
        for (const entry of list) {
            const r = entry.range || {}
            const key = r.min + ":" + r.max
            if (!seen.has(key))
                seen.set(key, { min: r.min, max: r.max })
        }
    }
    return [...seen.values()].sort((a, b) => a.min - b.min)
}

function thresholdForRange(list, range) {
    for (const entry of list) {
        const r = entry.range || {}
        if (r.min === range.min && r.max === range.max)
            return entry.threshold
    }
    return null
}

function cellText(value) {
    return (value === null || value === undefined) ? "–" : String(value)
}

// "怎么用" 步骤块
function renderUsage(steps, verdict) {
    let html = '<div class="chart_usage"><div class="chart_usage_title">怎么用</div><ol>'
    for (const s of steps) html += '<li>' + s + '</li>'
    html += '</ol>'
    if (verdict) html += '<div class="chart_verdict">' + verdict + '</div>'
    return html + '</div>'
}

function renderGunChart(gun) {
    if (!gun || !gun.entries)
        return '<p class="chart_empty">无数据</p>'
    const aspects = gun.aspects || []
    const classes = gun.gun_classes || []

    const rows = []
    for (const cls of classes) {
        for (const aspect of aspects) {
            const list = (gun.entries[cls] || {})[aspect] || []
            rows.push({ cls, aspect, label: aspectLabel(aspect), list })
        }
    }
    const ranges = collectRanges(rows.map(r => r.list))

    let html = '<table class="chart_table"><thead><tr><th class="col_head">机炮</th><th class="col_head">方位</th>'
    for (const r of ranges) html += '<th class="col_num">' + rangeLabel(r) + ' 格</th>'
    html += '</tr></thead><tbody>'

    let lastCls = null
    for (const row of rows) {
        html += '<tr>'
        html += '<th class="col_head">' + (row.cls === lastCls ? "" : row.cls) + '</th>'
        html += '<th class="col_head">' + row.label + '</th>'
        for (const r of ranges) {
            const v = thresholdForRange(row.list, r)
            html += '<td class="col_num' + (v === null || v === undefined ? " empty" : "") + '">' + cellText(v) + '</td>'
        }
        html += '</tr>'
        lastCls = row.cls
    }
    html += '</tbody></table>'

    // 机炮等级对照表（规则 12.2-3）
    const map = gunClassAircraft()
    const keys = Object.keys(map).sort()
    if (keys.length) {
        html += '<div class="chart_ref"><div class="chart_ref_title">机炮等级对照（看性能卡机炮栏）</div><table class="chart_ref_table">'
        for (const k of keys)
            html += '<tr><th>' + k + '</th><td>' + map[k].join("、") + '</td></tr>'
        html += '</table></div>'
    }
    return html
}

function renderMissileChart(table, kind) {
    if (!table || !table.entries)
        return '<p class="chart_empty">无数据</p>'
    const classes = table.missile_classes || []
    const rows = classes.map(cls => ({ cls, list: table.entries[cls] || [] }))
    const ranges = collectRanges(rows.map(r => r.list))

    let html = '<table class="chart_table"><thead><tr><th class="col_head">导弹生产国</th>'
    for (const r of ranges) html += '<th class="col_num">' + rangeLabel(r) + ' 格</th>'
    html += '</tr></thead><tbody>'
    for (const row of rows) {
        html += '<tr><th class="col_head">' + missileClassLabel(row.cls) + '</th>'
        for (const r of ranges) {
            const v = thresholdForRange(row.list, r)
            html += '<td class="col_num' + (v === null || v === undefined ? " empty" : "") + '">' + cellText(v) + '</td>'
        }
        html += '</tr>'
    }
    return html + '</tbody></table>'
}

function renderCharts() {
    const body = document.getElementById("charts_body")
    if (!body) return
    const tables = (typeof data !== "undefined" && data && data.combat_tables) || null
    let html = ""

    html += '<section class="chart_section"><h3>游戏基本流程</h3><ol class="chart_flow">'
    for (const [title, desc, rule] of GAME_FLOW)
        html += '<li><b>' + title + '</b><span>' + desc + '</span>' +
            (rule ? '<em>' + rule + '</em>' : '') + '</li>'
    html += '</ol></section>'

    if (tables) {
        // ★ 特殊机动：放在流程之后、判定表之前的显眼位置。
    //   规则 11.0 的三个特殊机动**只在资格满足时才在面板上冒出按钮**，
    //   玩家在辅助表里找不到它们是什么/怎么触发 ✗
    //   这里给出完整对照，并把"按钮是资格到了才出现"这件事说清楚 ✓
    html += '<section class="chart_section chart_maneuver"><h3>特殊机动（规则 11.0）</h3>'
    html += '<p class="rf_note">' +
        '三种特殊机动都要同时满足<b>前提 / 实施方法 / 实施后的限制</b>三条。' +
        '受<b>轰炸</b>或<b>损伤</b>的飞机<b>不能</b>实施任何特殊机动。' +
        '<br><b>关键：前提里的飞行状态要在「上一回合」就选好</b> —— 本回合才想起来是来不及的。' +
        '操作面板上的对应按钮<b>只在资格满足的那一刻出现</b>，突然多出按钮是正常的，不是出错。' +
        '</p>'
    html += '<table class="chart_table man_table"><thead><tr>' +
        '<th>机动</th><th>前提（上一回合就要准备）</th><th>怎么触发</th><th>效果</th><th>之后的限制</th>' +
        '</tr></thead><tbody>'
    for (const row of SPECIAL_MANEUVERS)
        html += '<tr>' + row.map((c, i) => '<td' + (i === 0 ? ' class="man_name"' : '') + '>' + escapeHtml(c) + '</td>').join("") + '</tr>'
    html += '</tbody></table></section>'

    html += '<section class="chart_section"><h3>机炮攻击结果表</h3>'
        html += renderUsage([
            '确认攻击机的<b>机炮等级</b>（性能卡机炮栏，A–G，见下表对照）',
            '确认<b>攻击方位</b>：由目标敌机看，攻击来自哪个方向区域；同格时按进入格子的方向判定',
            '数<b>距离</b>：机炮最大射程 2 格',
            '在表中找到三者交汇处的<b>标准值</b>，掷 2D6'
        ], '<b>低于</b>标准值 → <i class="v_kill">击落</i>　' +
           '<b>等于</b>标准值 → <i class="v_damage">损伤</i>　' +
           '<b>高于</b>标准值 → <i class="v_miss">无效</i>　' +
           '<span class="chart_note">已损伤的飞机再次受创，结果为「损伤」也直接击落</span>')
        html += renderAspectDiagram("gun")
        html += renderGunChart(tables.gun) + '</section>'

        html += '<section class="chart_section"><h3>HS 导弹命中判定表（红外制导）</h3>'
        html += renderUsage([
            '在飞机<b>结束移动的瞬间</b>发射，本回合未移动则不能发射',
            '数攻击机到目标的<b>格数</b>：不计发射机所在格，计入目标所在格',
            '按剧本记载的<b>导弹生产国</b>选栏目，找到对应射程的数值',
            '掷 2D6'
        ], '<b>点数总和 ≤ 表中数值</b> → <i class="v_kill">命中</i>')
        html += renderAspectDiagram("missile")
        html += renderMissileChart(tables.hs, "HS") + '</section>'

        html += '<section class="chart_section"><h3>RH 导弹命中判定表（雷达制导）</h3>'
        html += renderUsage([
            '在每回合的 <b>RH 导弹发射阶段</b>发射，目标须在前方区域、高度差 ≤ 3',
            '发射后把与发射机编号相同的<b>锁定标记</b>放在目标上',
            '数攻击机到目标的<b>格数</b>：不计发射机所在格，计入目标所在格',
            '按剧本记载的<b>导弹生产国</b>选栏目，找到对应射程的数值，掷 2D6'
        ], '<b>点数总和 ≤ 表中数值</b> → <i class="v_kill">命中</i>　' +
           '<span class="chart_note">导引中的飞机本回合不能攻击</span>')
        html += renderMissileChart(tables.rh, "RH") + '</section>'
    } else {
        html += '<p class="chart_empty">判定表数据未加载。</p>'
    }
    body.innerHTML = html
}

function bindChartsDialog() {
    const button = document.getElementById("charts_button")
    const dialog = document.getElementById("charts_dialog")
    const close = document.getElementById("charts_close")
    if (!button || !dialog) return
    button.onclick = () => {
        const willShow = dialog.hidden
        if (willShow) renderCharts()
        dialog.hidden = !willShow
        button.classList.toggle("active", willShow)
    }
    if (close) close.onclick = () => {
        dialog.hidden = true
        button.classList.remove("active")
    }
}

// ---------------------------------------------------------------------------
// 性能面板（规则 6.0 飞机性能卡）
//
// 5x5 飞行状态表，每格三个数值：移动力 / 高度变化 / 回旋次数。
// 数据来自 data/aircraft-cards.js（27 张卡全在浏览器本地），
// 所以能查任意机型 —— 包括对手的。
// ---------------------------------------------------------------------------

// 当前查看的是哪一架（默认跟当前行动飞机）
// 性能面板同时展示的飞机编号，最多 2 架（0 架时会自动补当前行动的那一架）。
// 对比双方性能卡是这类游戏最常见的需求，右侧空间也够放两张。
let performance_ids = []

function aircraftCardOf(typeId) {
    const cards = (typeof aircraft_cards !== "undefined" && Array.isArray(aircraft_cards)) ? aircraft_cards : []
    return cards.find(card => card.id === typeId) || null
}

function cellProfile(card, row, column) {
    const cell = card && card.flightTable && card.flightTable[row] ? card.flightTable[row][column] : null
    return cell || null
}

function renderPerformancePanel() {
    const host = document.getElementById("panel_performance")
    if (!host) return
    const list = (typeof view !== "undefined" && view && Array.isArray(view.aircraft)) ? view.aircraft : []
    if (!list.length) {
        host.innerHTML = '<p class="panel_empty">还没有飞机。</p>'
        return
    }
    const currentId = (typeof view !== "undefined" && view && view.currentAircraftId !== null && view.currentAircraftId !== undefined)
        ? view.currentAircraftId : list[0].id

    // 丢掉已经不在场上的编号（被击落/退场）
    performance_ids = performance_ids.filter(id => list.some(a => a.id === id))
    if (!performance_ids.length)
        performance_ids = [currentId]

    // 机型选择：只列场上有的飞机（含对手），查对手性能卡是合法且必要的。
    // 点一下加入对比，再点一下移出；最多两架，第三架会挤掉最早选的那架。
    let html = '<div class="perf_picker">'
    for (const a of list) {
        const names = a.name || {}
        const slot = performance_ids.indexOf(a.id)
        html += '<button type="button" class="perf_pick ' + sideClass(a.owner) +
            (slot >= 0 ? " picked" : "") + (a.id === currentId ? " current" : "") +
            '" data-aircraft="' + a.id + '"' +
            ' title="点一下加入对比，再点一下移出（最多两架）">' +
            (slot >= 0 ? '<u class="perf_slot">' + (slot + 1) + '</u>' : '') +
            '<b>' + (a.id + 1) + '</b>' + escapeHtml(names.zh || a.aircraftTypeId) +
            (a.altitude !== null && a.altitude !== undefined ? '<i>高' + a.altitude + '</i>' : '<i>未部署</i>') +
            '</button>'
    }
    html += '</div>'

    html += '<div class="perf_cards cols' + performance_ids.length + '">'
    for (const id of performance_ids) {
        const unit = list.find(a => a.id === id)
        if (unit)
            html += perfCardHtml(unit)
    }
    html += '</div>'

    host.innerHTML = html
    bindPerformancePicker(host)
}

// 单架飞机的性能卡（表头 + 5x5 表 + 图例）
function perfCardHtml(unit) {
    const card = aircraftCardOf(unit.aircraftTypeId)
    const names = unit.name || {}
    let html = '<section class="perf_card ' + sideClass(unit.owner) + '">'
    html += '<div class="perf_head"><b>' + (unit.id + 1) + ' ' +
        escapeHtml(names.zh || unit.aircraftTypeId) + '</b>'
    if (names.nickname) html += '<span class="perf_nick">' + escapeHtml(names.nickname) + '</span>'
    html += '<span class="perf_state">' + escapeHtml(flightStateLabel(unit.flightStateId)) + '</span></div>'

    if (!card) {
        html += '<p class="panel_empty">没有这一型的性能卡数据。</p></section>'
        return html
    }

    html += '<table class="perf_table"><thead><tr><th></th>'
    for (const column of FLIGHT_COLS) html += '<th>' + FLIGHT_COL[column] + '</th>'
    html += '</tr></thead><tbody>'
    for (const row of FLIGHT_ROWS) {
        html += '<tr><th class="perf_row_head">' + FLIGHT_ROW[row] + '</th>'
        for (const column of FLIGHT_COLS) {
            const cell = cellProfile(card, row, column)
            const id = row + "_" + column
            const isCurrent = unit.flightStateId === id
            const isSelected = unit.selectedFlightStateId === id
            html += '<td class="perf_cell' + (isCurrent ? " current" : "") + (isSelected ? " selected" : "") + '">'
            if (cell) {
                html += '<span class="perf_mv">' + ((cell.movement || []).join("/") || "-") + '</span>'
                html += '<span class="perf_alt">' + ((cell.altitudeChange || []).map(n => n > 0 ? "+" + n : n).join("/") || "0") + '</span>'
                html += '<span class="perf_tn">' + ((cell.turns || []).join("/") || "0") + '</span>'
            } else {
                html += '<span class="perf_na">–</span>'
            }
            html += '</td>'
        }
        html += '</tr>'
    }
    html += '</tbody></table>'

    // 图例分两段 —— 原来只有第一段（三个数字的含义），
    // 格子本身的两种高亮**完全没有说明** ✗
    // 玩家看到一格金黄一格浅蓝，不知道怎么读。
    //
    // 第二段只在真的出现了那两种状态时才显示 —— 没选中任何状态时
    // 摆一个用不上的图例反而添乱 ✓
    const hasCurrent = unit.flightStateId && FLIGHT_ROWS.some(r => FLIGHT_COLS.some(c => r + "_" + c === unit.flightStateId))
    const hasSelected = !!unit.selectedFlightStateId
    html += '<div class="perf_legend"><span class="perf_mv">移动力</span>' +
        '<span class="perf_alt">高度变化</span><span class="perf_tn">回旋次数</span></div>'
    if (hasCurrent || hasSelected) {
        html += '<div class="perf_legend perf_legend_cells">'
        if (hasCurrent) html += '<span class="perf_sw perf_sw_current"></span><span class="perf_sw_text">当前所处状态</span>'
        if (hasSelected) html += '<span class="perf_sw perf_sw_selected"></span><span class="perf_sw_text">本回合选定</span>'
        html += '</div>'
    }
    html += '</section>'
    return html
}

function bindPerformancePicker(host) {
    for (const button of host.querySelectorAll(".perf_pick")) {
        button.onclick = () => {
            const id = Number(button.dataset.aircraft)
            const at = performance_ids.indexOf(id)
            if (at >= 0)
                performance_ids.splice(at, 1)          // 再点一下移出
            else {
                performance_ids.push(id)               // 加入对比
                if (performance_ids.length > 2)
                    performance_ids.shift()            // 最多两架，挤掉最早的
            }
            if (!performance_ids.length)
                performance_ids = [id]                 // 不允许一架都不选
            renderPerformancePanel()
        }
    }
}

function renderPanels() {
    if (typeof view === "undefined" || !view || !Array.isArray(view.aircraft))
        return
    const list = view.aircraft
    const current = view.currentAircraftId
    try {
        renderAircraftPanel(list, current)
    renderPerformancePanel()
        renderArmamentPanel(list, current)
    } catch (error) {
        if (typeof console !== "undefined")
            console.warn("renderPanels failed: " + (error && error.message))
    }
}

// ---------------------------------------------------------------------------
// 操作按钮 -> header 的 #actions（平台约定的位置）
// ---------------------------------------------------------------------------

// 阶段名的中文对照。
//
// 规则书 7.0(2) 把 1 个回合分成 5 个阶段，界面上就该显示这五个名字，
// 而不是把服务端的 phase 标识符（deploy_hex / move_aircraft …）直接摆出来。
// 部署阶段是规则书 13.0「准备剧本」里的内容，单列。
function phaseLabel(phase) {
    return ({
        // 13.0 准备剧本
        deploy_hex: "部署 · 选格",
        deploy_altitude: "部署 · 选高度",
        deploy_heading: "部署 · 选航向",
        // 7.0(2) 的五个阶段
        determine_order: "① 行动顺序决定",
        choose_flight_state: "② 移动飞行状态标记",
        move_aircraft: "③ 飞机移动",
        post_move_attack: "③ 飞机攻击",
        choose_attack_target: "③ 选择攻击目标",
        rh_resolution: "④ RH导弹命中判定",
        rh_launch: "⑤ RH导弹发射",
        // 收尾
        begin_turn: "回合开始",
        end_turn: "回合结束",
        game_over: "对局结束"
    })[phase] || phase || "-"
}

function actionLabel(name) {
    return ({
        deploy_hex: "部署格", deploy_heading: "纸面航向", deploy_altitude: "初始高度",
        flight_state: "飞行状态", choose_flight_state: "飞行状态",
        movement_value: "移动力", altitude_change: "高度变化", turn_value: "转向次数",
        altitude_step: "改变高度",
        move_forward: "向前移动", turn_left: "左转", turn_right: "右转",
        finish_move: "结束移动", attack_weapon: "攻击武器", attack_target: "攻击目标",
        // ★ 措辞：这两个动作都**不是**放弃什么，而是「本阶段我不做，继续往下」。
        //   原来叫「放弃攻击 / 放弃RH发射」，玩家会以为不点它就卡在这儿 ✗
        //   功能不变（都只是推进到下一阶段），说法要跟行为一致 ✓
        skip_attack: "不攻击，继续", rh_target: "发射RH", skip_rh_launch: "不发射RH，继续",
        // ★ rh_resolution 阶段只有两个出路，名字必须让人一眼看出它们是"两种结局"：
        //     继续锁定并判定  —— 到点必判，规则 14.2.2(1)
        //     放弃锁定并解除  —— 主动作废这枚导弹
        //   原来叫「判定RH / 中止RH导引」，两个都像"可选动作"，
        //   玩家会以为"不点就继续锁着" ✗
        resolve_rh: "继续锁定并判定", abort_rh_guidance: "放弃锁定并解除", radar_target: "尝试雷达锁定",
        clear_radar_lock: "解除雷达锁定",
        rudder_roll_left: "左侧舵滚转", rudder_roll_right: "右侧舵滚转",
        finish_with_immelmann: "殷麦曼回旋并结束", finish_with_split_s: "分裂S并结束",
        gun_target: "航炮目标", fire_gun: "航炮目标", skip_gun_attack: "放弃航炮",
        // 剧本专属动作。这四个漏过一阵子 —— 交叉核对「服务端 add(actions,…) 的名字」
        // 和「这张表的键」才发现，表里没有的就原样显示英文。
        reveal_bombers: "公开轰炸机", drop_bombs: "投弹",
        take_upgrade: "加挂导弹", declare_ace: "宣布王牌",
        // 平台的约定动作名，模块自己实现（见 rules.src.js 的 newAction 包装）
        undo: "撤销"
    })[name] || name
}

// ---------------------------------------------------------------------------
// 竖直高度表（规则 5.2）—— 侧边栏左边那一列
//
// 高度表本来就是竖着的 0-37 层，横排完全没法看。
// 当服务器提供 deploy_altitude 时，点某一层直接选该高度。
// ---------------------------------------------------------------------------

// 高度表：单列 38 行（0-37）。
// 算子（飞机图标）是这一列的主角，尽量占满行的高和宽。
// 高度表顶上的说明。
//   可点时       -> 告诉玩家点层号就是设初始高度
//   不可点时     -> 说明高度是怎么来的（掷骰 / 固定 / 同前一批……）
// 玩家在侧栏就该知道自己的初始高度从哪来、能不能自己挑。
function altitudeNoteText(selectable) {
    if (selectable) return "点层号设为初始高度"
    const brief = (typeof view !== "undefined" && view && view.scenarioBrief) || null
    const forces = (brief && Array.isArray(brief.forces)) ? brief.forces : []
    const specs = forces.map(f => f.altitude).filter(Boolean)
    if (!specs.length) return ""
    return [...new Set(specs.map(altitudeText))].join(" / ")
}

function renderAltitudeStrip() {
    const strip = document.getElementById("altitude_strip")
    if (!strip)
        return
    const list = (typeof view !== "undefined" && view && Array.isArray(view.aircraft)) ? view.aircraft : []
    const current = (typeof view !== "undefined" && view && view.currentAircraftId)
    // 移动中的飞机高度也在变，用进行中的值，否则高度标记要等移动结束才跳
    const planForAlt = (typeof view !== "undefined" && view && view.movement) ? view.movement : null
    const placed = list.filter(a => a.altitude !== null && a.altitude !== undefined && !a.crashed)
        .map(a => (planForAlt && planForAlt.aircraftId === a.id && Number.isInteger(planForAlt.altitude))
            ? Object.assign({}, a, { altitude: planForAlt.altitude }) : a)

    // 服务器允许选的高度（部署阶段）
    const offered = (typeof view !== "undefined" && view && view.actions && Array.isArray(view.actions.deploy_altitude))
        ? view.actions.deploy_altitude.map(Number) : []
    const selectable = offered.length > 0

    // 没有 deploy_altitude 不代表"没东西可选"，也可能是**掷骰决定**的。
    // 不说明白的话，玩家看着一列点不动的高度表会以为功能没做。
    const altNote = altitudeNoteText(selectable)
    let html = '<div class="as_title"><span class="as_label">高度</span>' +
        (altNote ? '<span class="as_note">' + escapeHtml(altNote) + '</span>' : '') +
        '</div><div class="as_body"><div class="as_col">'
    for (let alt = ALT_MAX; alt >= ALT_MIN; --alt) {
        // 同层可能有双方各 4 架共 8 个算子。全部塞进 79px 时每个只剩 10px，
        // 数字会被裁掉 —— 把架数写到行上，CSS 按数量分级缩字号。
        const atThisAlt = placed.filter(a => Number(a.altitude) === alt)
        const marks = atThisAlt.map(a =>
            '<i class="as_mark ' + sideClass(a.owner) +
            (a.id === current ? " current" : "") +
            (a.actedThisTurn && a.id !== current ? " acted" : "") +
            '" title="' + escapeHtml((a.name && a.name.zh) || a.aircraftTypeId) + ' #' + (a.id + 1) +
            (a.id === current ? '　← 正在行动' : a.actedThisTurn ? '　✓ 本回合已行动' : '') + '">' +
            (a.id + 1) + '</i>'
        ).join("")
        const labeled = alt % 5 === 0
        const canPick = selectable && offered.indexOf(alt) >= 0
        // 有算子的行也必须显示高度数字。
        // 只在 5 的倍数标数字时，14 层的算子看起来像挂在"15"底下 —— 根本分不清在哪一层。
        html += '<div class="as_row' + (labeled ? " labeled" : "") +
            (marks ? " has_marks" : "") + (canPick ? " pickable" : "") +
            '" data-alt="' + alt + '" data-marks="' + atThisAlt.length + '">' +
            // ★ 数字**一直渲染**，由 CSS 决定什么时候看得见：
            //   5 的倍数、有算子的行、以及鼠标悬浮的那一行。
            // 原来是"不显示就不渲染"，结果中间那些行光看不知道是几层 ✗
            '<span class="as_num">' + alt + '</span>' +
            '<span class="as_marks">' + marks + '</span>' +
            '</div>'
    }
    html += '</div></div>'
    strip.innerHTML = html
    strip.classList.remove("cols2")

    // 悬浮面板用满可用高度（header 下方到状态条上方）。
    // 之前让它躲在操作栏下面，38 行只剩 424px、行高 10px，算子反而更小。
    // 操作栏那边用 padding-left 给面板让位，两边互不遮挡。
    const header = document.querySelector("header")
    const foot = document.getElementById("status")
    const mainBox = document.querySelector("main")
    const topEdge = header ? header.getBoundingClientRect().bottom : 45
    let bottomEdge = foot ? foot.getBoundingClientRect().top : window.innerHeight
    // 窄屏（<=900px）时侧边栏被排到 main 下面。高度表是悬浮的，
    // 若照旧铺到状态条顶，就会整个盖住侧边栏。它本来就只是地图的高度标尺，
    // 底边停在 main 底部即可。
    if (window.innerWidth <= 900 && mainBox) {
        const mainBottom = mainBox.getBoundingClientRect().bottom
        if (mainBottom > topEdge + 40 && mainBottom < bottomEdge)
            bottomEdge = mainBottom
    }
    strip.style.top = Math.round(topEdge) + 6 + "px"
    strip.style.bottom = Math.round(window.innerHeight - bottomEdge) + 6 + "px"

    if (selectable) {
        for (const row of strip.querySelectorAll(".as_row.pickable")) {
            row.onclick = () => send_action("deploy_altitude", Number(row.dataset.alt))
        }
    }
}

// ---------------------------------------------------------------------------
// 锁定 / 导引图层（规则 14.2）
//
// 规则 14.2-2：发射 RH 后，把与发射机编号相同的锁定标记放在目标飞机上。
// 规则 14.2-3：正在导引导弹的飞机本回合不能攻击 —— 必须一眼看出来。
// 这两样以前只存在于数据里（view.radarLocks / view.rhGuidance），地图上什么都没有。
// ---------------------------------------------------------------------------

const HUD_SVG_NS = "http://www.w3.org/2000/svg"

function hudEl(tag, attrs) {
    const node = document.createElementNS(HUD_SVG_NS, tag)
    for (const k of Object.keys(attrs || {}))
        node.setAttribute(k, attrs[k])
    return node
}

function renderHudLayer() {
    if (!rendered_map_model || typeof F16MapUnits === "undefined")
        return
    let svg = map_canvas
    if (svg && svg.tagName && svg.tagName.toLowerCase() !== "svg")
        svg = svg.querySelector("svg")
    if (!svg)
        return
    let layer = svg.querySelector("g.hud-layer")
    if (!layer) {
        layer = hudEl("g", { class: "hud-layer" })
        svg.appendChild(layer)
    }
    layer.replaceChildren()
    if (typeof view === "undefined" || !view)
        return

    // ★ 画高亮要用**进行中的位置**，不是 unit.position。
    //
    //   renderUnitLayer 里算子读的是 view.movement.position（移动过程中的实时格），
    //   而 unit.position 只在移动结束提交时才更新 ——
    //   两边读的位置不一样，结果就是"算子飞走了、圈还钉在原来那格"✗
    //   （用户报的就是这个）
    const aircraft = Array.isArray(view.aircraft) ? view.aircraft : []
    const movementPlan = view.movement && typeof view.movement === "object" ? view.movement : null
    const livePosition = (unit) => {
        if (!unit) return null
        if (movementPlan && movementPlan.aircraftId === unit.id && movementPlan.position)
            return movementPlan.position
        return unit.position || null
    }
    const byId = new Map(aircraft.map(a => [a.id, a]))
    const centerOf = (unit) => {
        const position = livePosition(unit)
        if (!position)
            return null
        try { return F16MapUnits.unitCenter(rendered_map_model, position) } catch (error) { return null }
    }

    // 当前正在操作的那一架：套一个高亮圈，和面板标题上的番号对应
    // （以前地图上完全看不出来现在轮到谁 ✗）
    const currentUnit = aircraft.find(a => a.id === view.currentAircraftId)
    const curPoint = centerOf(currentUnit)
    if (curPoint) {
        // ★ 要"高亮算子"而不是"框住格子"：
        //   虚线圈围在格子外面，看着像"这格被选中"，不像"这架飞机在动" ✗
        //   改成压在算子底下的光晕 + 贴边的实心圈 —— 视觉上就是那枚算子本身在发光 ✓
        layer.appendChild(hudEl("circle", { class: "hud_current_glow",
            cx: curPoint.x.toFixed(1), cy: curPoint.y.toFixed(1), r: 25 }))
        layer.appendChild(hudEl("circle", { class: "hud_current_edge",
            cx: curPoint.x.toFixed(1), cy: curPoint.y.toFixed(1), r: 21 }))
        const pip = hudEl("text", { class: "hud_current_num",
            x: curPoint.x.toFixed(1), y: (curPoint.y - 24).toFixed(1) })
        pip.textContent = String(view.currentAircraftId + 1)
        layer.appendChild(pip)
    }

    // 锁定标记：画在被锁定的目标上，数字是发射机编号
    for (const lock of (view.radarLocks || [])) {
        const target = byId.get(lock.targetId)
        const point = centerOf(target)
        if (!point)
            continue
        const locker = byId.get(lock.lockerId)
        const lockerPoint = centerOf(locker)
        if (lockerPoint) {
            layer.appendChild(hudEl("line", { class: "hud_lock_line",
                x1: lockerPoint.x.toFixed(1), y1: lockerPoint.y.toFixed(1),
                x2: point.x.toFixed(1), y2: point.y.toFixed(1) }))
        }
        const bx = point.x + 14, by = point.y - 14
        layer.appendChild(hudEl("circle", { class: "hud_lock_bg", cx: bx.toFixed(1), cy: by.toFixed(1), r: 8.5 }))
        const text = hudEl("text", { class: "hud_lock_num", x: bx.toFixed(1), y: (by + 4).toFixed(1) })
        text.textContent = String(lock.lockerId + 1)
        layer.appendChild(text)
    }

    // 导引指示：套在正在导引的飞机上
    const guiding = new Set()
    for (const guide of (view.rhGuidance || [])) {
        const launcher = byId.get(guide.launcherId)
        const point = centerOf(launcher)
        if (!point || guiding.has(guide.launcherId))
            continue
        guiding.add(guide.launcherId)
        layer.appendChild(hudEl("circle", { class: "hud_guide_ring",
            cx: point.x.toFixed(1), cy: point.y.toFixed(1), r: 23 }))
        // 导引中的飞机连一条虚线到目标，表明导弹在追谁
        const targetPoint = centerOf(byId.get(guide.targetId))
        if (targetPoint) {
            layer.appendChild(hudEl("line", { class: "hud_guide_line",
                x1: point.x.toFixed(1), y1: point.y.toFixed(1),
                x2: targetPoint.x.toFixed(1), y2: targetPoint.y.toFixed(1) }))
        }
        const tag = hudEl("text", { class: "hud_guide_tag",
            x: point.x.toFixed(1), y: (point.y - 27).toFixed(1) })
        tag.textContent = "导引中"
        layer.appendChild(tag)
    }
}

// ---------------------------------------------------------------------------
// 地图可点层：部署格直接点地图选，不用下拉列表
//
// 规则 4.1-3：飞机单位正面放在六边形格内，机头对准一条边。
// 部署本来就是在图上指格子，摊成几百项的下拉完全背离操作方式。
// ---------------------------------------------------------------------------

// 哪些动作的值是"格号"，可以直接在地图上点
const HEX_VALUED_ACTIONS = ["deploy_hex"]

function currentHexTargets() {
    if (typeof view === "undefined" || !view || !view.actions)
        return null
    for (const name of HEX_VALUED_ACTIONS) {
        const values = view.actions[name]
        if (Array.isArray(values) && values.length) {
            // ★ 格号是**每张图各自从 0101 开始**的：formatPaperHex(列, 行) 不带图号，
            //   所以 A、B、C 三张图上都有 "0118" 这个格子。
            //   只按格号匹配会把三张图同时点亮，而服务端是按
            //   unit.deploymentRule.mapIndex 解析格号的 —— 于是"点哪张图都落到同一张图"。
            //   必须连图号一起匹配（渲染器已经写好了 data-map / data-key）。
            const mapIndex = Number.isInteger(view.pendingDeploymentMapIndex) ? view.pendingDeploymentMapIndex : null
            const mapId = mapIndex !== null && Array.isArray(view.mapLayout) && view.mapLayout[mapIndex]
                ? view.mapLayout[mapIndex].id : null
            return { name, codes: new Set(values.map(String)), mapId }
        }
    }
    return null
}

function clearHexTargets(svg) {
    if (!svg) return
    for (const g of svg.querySelectorAll(".numbered-hex.hex_target")) {
        g.classList.remove("hex_target")
        g.onclick = null
    }
}

// ---------------------------------------------------------------------------
// 纸面航向：点周围的邻格来选（规则 4.1-3 的"机头对准一条边"）
//
// 航向 1-6 就是六边形的六个邻格方向。摊成一排按钮玩家还要在脑子里换算，
// 直接点邻格 = 把机头指向那边，符合规则书里"机头对准一条边"的说法。
// 内部朝向 0 = 正上，对应纸面航向 6（geometry.internalHeadingToPaper）。
// ---------------------------------------------------------------------------

function markHeadingTargets() {
    let svg = map_canvas
    if (svg && svg.tagName && svg.tagName.toLowerCase() !== "svg")
        svg = svg.querySelector("svg")
    if (!svg)
        return
    // 清理上一轮的航向标记。
    //
    // ★ heading_origin 之前**只加不清** —— 每部署一架就在地图上永久留一个金格，
    //   部署到第 8 架时地图上就有 8 个金格，玩家根本不知道那是什么。
    //   它在"选机头朝向"这一步是有意义的（标出飞机自己站的位置），
    //   一旦不在这个阶段就必须清掉。
    for (const g of svg.querySelectorAll(".numbered-hex.heading_target, .numbered-hex.heading_origin")) {
        g.classList.remove("heading_target")
        g.classList.remove("heading_origin")
        g.removeAttribute("data-heading")
        g.onclick = null
    }
    if (typeof view === "undefined" || !view || !view.actions)
        return
    const offered = view.actions.deploy_heading
    if (!Array.isArray(offered) || !offered.length || !view.pendingDeploymentHex)
        return
    if (typeof F16MapGeometry === "undefined")
        return

    const mapIndex = view.pendingDeploymentMapIndex || 0
    let base = null
    try { base = F16MapGeometry.paperHexToLogical(mapIndex, view.pendingDeploymentHex) } catch (error) { return }
    if (!base)
        return
    const mapId = String.fromCharCode(65 + mapIndex)

    // 先把已选的部署格标出来（机头朝向的起点）
    const baseEl = svg.querySelector('.numbered-hex[data-key="' + mapId + ":" + view.pendingDeploymentHex + '"]')
    if (baseEl)
        baseEl.classList.add("heading_origin")

    for (let h = 0; h < 6; h++) {
        const paper = F16MapGeometry.internalHeadingToPaper(h)
        if (offered.indexOf(paper) < 0)
            continue
        let code = null
        try { code = F16MapGeometry.logicalToPaperHex(F16MapGeometry.neighbor(base, h)).code } catch (error) { continue }
        const el = svg.querySelector('.numbered-hex[data-key="' + mapId + ":" + code + '"]')
        if (!el)
            continue
        el.classList.add("heading_target")
        el.setAttribute("data-heading", String(paper))
        el.onclick = (evt) => {
            evt.stopPropagation()
            send_action("deploy_heading", paper)
        }
    }
}

// ---------------------------------------------------------------------------
// 方位铺满：把一整张地图按「相对某架飞机」的四个方位区涂色
//
// 规则 4.1(4) 的方位是**从飞机出发的 60° 扇形**，一直延伸到底图边缘 ——
// 不是只有邻接的那几格。移动时把它铺满，玩家一眼就知道"冲谁去"。
//
// 判定复用 aspectSectorOf（和引擎 rayDirection 同一套分档），
// 所以铺出来的颜色就是引擎实际会用的结论。
// ---------------------------------------------------------------------------
const ASPECT_ZONE_CLASS = {
    front: "az_front", front_side: "az_front_side",
    rear_side: "az_rear_side", rear: "az_rear", none: "az_none"
}

function hexAngleFrom(q, r, heading) {
    // 轴向偏移 -> 屏幕角度（正上方为 0、顺时针为正），再减去机头朝向
    const dx = -q * 1.5
    const dy = (r + q / 2) * Math.sqrt(3)
    const deg = (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360
    const hdg = (heading || 0) * 60
    return (deg - hdg + 360) % 360
}

// 清掉铺色
function clearAspectPaint() {
    let svg = map_canvas
    if (svg && svg.tagName && svg.tagName.toLowerCase() !== "svg")
        svg = svg.querySelector("svg")
    if (!svg) return
    for (const g of svg.querySelectorAll(".numbered-hex.az_painted"))
        g.classList.remove("az_painted", "az_front", "az_front_side", "az_rear_side", "az_rear")
}

// 给某一架飞机铺满全图方位。unit 为空则按"当前操作的飞机"。
function paintAspectFor(unit) {
    clearAspectPaint()
    if (!unit || !unit.position || !Number.isInteger(unit.heading))
        return 0
    let svg = map_canvas
    if (svg && svg.tagName && svg.tagName.toLowerCase() !== "svg")
        svg = svg.querySelector("svg")
    if (!svg || typeof F16MapGeometry === "undefined")
        return 0
    const model = rendered_map_model
    if (!model) return 0
    const origin = unit.position
    let painted = 0
    for (const g of svg.querySelectorAll(".numbered-hex")) {
        const code = g.getAttribute("data-hex")
        const mapId = g.getAttribute("data-map")
        if (!code || !mapId) continue
        const mapIndex = mapId.charCodeAt(0) - 65
        let pos = null
        try { pos = F16MapGeometry.paperHexToLogical(mapIndex, code) } catch (error) { continue }
        const dq = pos.q - origin.q, dr = pos.r - origin.r
        if (dq === 0 && dr === 0) continue
        const deg = hexAngleFrom(dq, dr, unit.heading)
        const zone = aspectOfDirection(aspectSectorOf(deg), 0)
        const cls = ASPECT_ZONE_CLASS[zone]
        if (!cls) continue
        g.classList.add("az_painted", cls)
        painted++
    }
    return painted
}

// 地图上被「点算子查看方位」选中的那一架
let aspectInspectId = null

// 按 id 取一架飞机，并套用**进行中的**位置与朝向。
//
// unit.position 只在移动提交时才写入；移动过程中真位置在 view.movement 里。
// 铺方位必须和算子画在同一格 —— 读 unit.position 会铺到起飞那格去。
function liveUnitOf(id) {
    if (typeof view === "undefined" || !view || !Array.isArray(view.aircraft)) return null
    const unit = view.aircraft.find(a => a.id === id)
    if (!unit) return null
    const mv = view.movement
    if (mv && mv.aircraftId === unit.id)
        return Object.assign({}, unit, {
            position: mv.position || unit.position,
            heading: Number.isInteger(mv.heading) ? mv.heading : unit.heading
        })
    return unit
}

function paintedUnit() {
    if (typeof view === "undefined" || !view || !Array.isArray(view.aircraft)) return null
    // 手动点算子查看：优先用它
    if (aspectInspectId !== null) {
        const picked = liveUnitOf(aspectInspectId)
        if (picked && picked.position) return picked
    }
    const current = liveUnitOf(view.currentAircraftId)
    if (current && current.position) return current
    return null
}

function refreshAspectPaint() {
    if (typeof view === "undefined" || !view) { clearAspectPaint(); return }
    const manual = aspectInspectId !== null      // 手动点算子查看：无视开关，一直显示
    const auto = aspectAutoShow() && isMovingPhase()
    if (!manual && !auto) { clearAspectPaint(); return }
    const unit = paintedUnit()
    if (unit) paintAspectFor(unit)
    else clearAspectPaint()
}

function isMovingPhase() {
    return typeof view !== "undefined" && view && view.phase === "move_aircraft"
}

function markHexTargets() {
    let svg = map_canvas
    if (svg && svg.tagName && svg.tagName.toLowerCase() !== "svg")
        svg = svg.querySelector("svg")
    if (!svg)
        return
    clearHexTargets(svg)

    const target = currentHexTargets()
    if (!target)
        return

    const all = svg.querySelectorAll(".numbered-hex")
    let count = 0
    // all 是三张图的所有格子；比例判定要用"目标图上的格子数"，见下方 scoped
    for (const g of all) {
        // 只点亮目标图上的格子（见 currentHexTargets 的说明）
        if (target.mapId && g.getAttribute("data-map") !== target.mapId)
            continue
        const code = g.getAttribute("data-hex")
        if (!target.codes.has(code))
            continue
        g.classList.add("hex_target")
        g.onclick = (evt) => {
            evt.stopPropagation()
            // 防连点：先清掉全部标记再发动作
            clearHexTargets(svg)
            send_action(target.name, code)
        }
        count++
    }

    // 可选格占多数时（例如部署第一架，整张图都合法）就不要再染色 ——
    // 全都高亮等于没高亮，反而盖掉了地图本身。此时只保留 hover 反馈。
    const scoped = target.mapId ? [...all].filter(g => g.getAttribute("data-map") === target.mapId).length : all.length
    const selective = scoped > 0 && count / scoped < 0.6
    svg.classList.toggle("hex_targets_selective", selective)
    svg.classList.toggle("hex_targets_all", count > 0 && !selective)
}

// ---------------------------------------------------------------------------
// 操作面板（常驻）—— 游戏的核心交互
//
// 这是玩家真正"下手"的地方：每一步都从这里点。
// 动作来自服务器下发的 view.actions，值有两种形态：
//   - 数组：需要选一个值（部署格 / 纸面航向 / 初始高度 / 飞行状态）
//   - 数字 1：无参动作，点一下即发（向前移动 / 左转 / 右转 / 结束移动 / 放弃攻击）
//
// 取值少的（<= 12）直接铺成一排按钮，一点即发；
// 取值多的（deploy_hex 可能有几百个格）用下拉 + 确认。
// ---------------------------------------------------------------------------

// 飞行状态 5x5：行 = 操纵杆前后，列 = 操纵杆左右（规则 5.3）
const FLIGHT_ROW = {
    rapid_climb: "急速爬升", climb: "爬升", level: "水平",
    dive: "下降", rapid_dive: "急速下降"
}
const FLIGHT_COL = {
    sharp_left: "急左", left: "左", straight: "直行", right: "右", sharp_right: "急右"
}

function flightStateLabel(id) {
    const text = String(id)
    for (const row of Object.keys(FLIGHT_ROW)) {
        if (text === row || text.startsWith(row + "_")) {
            const col = text.slice(row.length + 1)
            const colText = FLIGHT_COL[col] || col
            return FLIGHT_ROW[row] + (colText === "直行" ? "直行" : colText + "回旋")
        }
    }
    return text
}

// 纸面航向 1-6。内部朝向 0 是正上，对应纸面 6，顺时针 1,2,3,4,5。
const HEADING_LABEL = {
    "6": "6 ↑ 北", "1": "1 ↗ 东北", "2": "2 ↘ 东南",
    "3": "3 ↓ 南", "4": "4 ↙ 西南", "5": "5 ↖ 西北"
}

// 选项值 -> 按钮上的文字
//
// ★ 目标类动作的值是**内部飞机 id（0 起）** —— 直接 String() 出来就是
//   "2" "3"，而地图上算子印的是 id+1（"3" "4"）。
//   同一个 bug 波及 rh_target / attack_target / radar_target 三个动作，
//   玩家看到的按钮编号和地图算子对不上 ✗
//   这里统一 +1，并且带上阵营和机型，才不用对着地图数编号。
function choiceLabel(name, value) {
    const text = String(value)
    if (name === "flight_state" || name === "choose_flight_state")
        return flightStateLabel(text)
    if (name === "deploy_heading")
        return HEADING_LABEL[text] || text
    if (name === "deploy_altitude")
        return "高度 " + text
    if (name === "movement_value")
        return "移动力 " + text

    if (TARGET_VALUED_ACTIONS.indexOf(name) >= 0) {
        const unit = targetUnitOf(Number(value))
        if (!unit) return text
        const side = unit.owner === "Red" ? "红" : "蓝"
        return side + (unit.id + 1) + " " + ((unit.name && unit.name.zh) || unit.aircraftTypeId || "")
    }
    return text
}

// 值 = 飞机内部 id 的动作（就是上面说的那三个）
const TARGET_VALUED_ACTIONS = ["rh_target", "attack_target", "radar_target"]

function targetUnitOf(id) {
    if (typeof view === "undefined" || !view || !Array.isArray(view.aircraft))
        return null
    return view.aircraft.find(a => a.id === id) || null
}

// 数值型动作要把字符串转回数字；deploy_hex 是格号字符串，必须保持原样
function coerceActionValue(name, value) {
    if (name === "deploy_hex")
        return value
    return /^-?\d+$/.test(String(value)) ? Number(value) : value
}

// 规则 6.0：一个飞行状态对应「移动力 / 高度变化 / 回旋次数」三项。
// 操作面板必须把结果直接标在选项上，玩家才不用去翻性能卡。
function profileText(profile) {
    if (!profile) return ""
    const mv = (profile.movement || []).join("/")
    const alt = (profile.altitudeChange || []).map(n => (n > 0 ? "+" + n : String(n))).join("/")
    const tn = (profile.turns || []).length ? (profile.turns || []).join("/") : "0"
    return "移动" + (mv || "-") + " 高度" + (alt || "-") + " 回旋" + tn
}

// 格子里的紧凑数值："移动/高度/回旋"，如 "2/+1/1"、"3/-1-2/1"
function profileCompact(prof) {
    // 卡片上的**空值**（数据里是 [] ）不能渲染成 0 ✗
    //   "爬升急左" 的 altitudeChange 是 [] —— 卡片上那格本来就没写高度变化，
    //   也就是"这架飞机做不了这个状态"。
    //   原来画成 "0" 会让人读成"高度变化 0"（一个合法值），
    //   于是玩家点不动它却不知道为什么 ✗
    //   空值统一显示成 "—"，和显示区里卡片扫描件上的短横线一致 ✓
    const part = (list, fmt) => {
        if (!Array.isArray(list) || !list.length) return "—"
        return list.map(fmt).join("/")
    }
    const mv = part(prof.movement, n => String(n))
    const al = part(prof.altitudeChange, n => (n > 0 ? "+" + n : String(n)))
    const tn = part(prof.turns, n => String(n))
    return mv + "/" + al + "/" + tn
}


function currentPerformance() {
    if (typeof view === "undefined" || !view || !view.performance) return null
    return view.performance
}

// 本机当前有没有可打的武器（只用来决定提示措辞）
function getAvailableAttackWeaponsOfCurrent() {
    if (typeof view === "undefined" || !view || !view.actions) return false
    const list = view.actions.attack_weapon
    return Array.isArray(list) && list.length > 0
}

function makeActionButton(label, className, onClick) {
    const button = document.createElement("button")
    button.type = "button"
    button.className = className
    button.textContent = label
    button.onclick = onClick
    return button
}

// 飞行状态表 5x5 可点网格。
// 行 = 操纵杆前后（急速爬升/爬升/水平/下降/急速下降），
// 列 = 操纵杆左右（急左/左/直行/右/急右）。
// 服务器只下发当前可选的格，其余格子置灰。
const FLIGHT_ROWS = ["rapid_climb", "climb", "level", "dive", "rapid_dive"]
const FLIGHT_COLS = ["sharp_left", "left", "straight", "right", "sharp_right"]

function buildFlightStateGrid(values, actionName) {
    const offered = new Set(values.map(String))
    const perf = currentPerformance()
    const grid = document.createElement("div")
    grid.className = "fs_grid"
    for (const row of FLIGHT_ROWS) {
        for (const col of FLIGHT_COLS) {
            const id = row + "_" + col
            const cell = document.createElement("button")
            cell.type = "button"
            cell.className = "fs_cell"
            cell.dataset.state = id
            cell.title = flightStateLabel(id)
            // 格子里放两个短字：上排是升降，下排是左右
            const prof = perf && perf.matrix ? perf.matrix[id] : null
            // 两行紧凑布局：第一行"升降+左右"，第二行"移动/高度/回旋"。
            // 原来是三行，5x5 网格会把操作栏撑到 300px+，把下面的高度表挤到溢出。
            cell.innerHTML = '<i>' + (FLIGHT_ROW[row] || row).slice(0, 2) +
                (FLIGHT_COL[col] || col) + '</i>' +
                '<u>' + (prof ? profileCompact(prof) : "") + '</u>'
            // 三种状态必须一眼分清（规则 9.0：飞行状态标记横/纵移最多 2 格）：
            //   current      —— 现在就在这里
            //   selectable   —— 本次可以移到
            //   unreachable  —— 本次到不了
            const isCurrent = !!(perf && perf.flightStateId === id)
            const canGo = offered.has(id)
            if (isCurrent)
                cell.classList.add("current")
            if (canGo) {
                cell.classList.add("selectable")
                cell.onclick = () => send_action(actionName, id)
            } else if (!isCurrent) {
                cell.classList.add("unreachable")
            }
            if (!canGo && !isCurrent)
                cell.disabled = true
            cell.title = flightStateLabel(id) +
                (isCurrent ? "　← 当前状态" : canGo ? "　← 本次可达" : "　× 本次不可达")
            grid.appendChild(cell)
        }
    }
    return grid
}

// ---------------------------------------------------------------------------
// 操作面板：可拖动悬浮窗
//
// 面板原来占 body 网格的一行，被内容撑到 169~253px 高，地图只剩 390px 上下。
// 改成悬浮窗后地图拿回整高，玩家可以把它拖到不挡视线的地方。
// 位置存 localStorage，下次进来自动复位。
// ---------------------------------------------------------------------------

const F16_AB_POS_KEY = "f16-rtt/action-bar-pos"

function f16_ab_savePos(bar) {
    try {
        const box = bar.getBoundingClientRect()
        localStorage.setItem(F16_AB_POS_KEY, JSON.stringify({
            left: Math.round(box.left), top: Math.round(box.top)
        }))
    } catch (error) { /* 隐私模式 */ }
}

function f16_ab_restorePos(bar) {
    let saved = null
    try { saved = JSON.parse(localStorage.getItem(F16_AB_POS_KEY) || "null") } catch (error) { saved = null }
    if (!saved || !Number.isFinite(saved.left) || !Number.isFinite(saved.top))
        return
    f16_ab_place(bar, saved.left, saved.top)
}

// 把面板放到 (left, top)，并夹在视口内，保证标题栏永远抓得到
function f16_ab_place(bar, left, top) {
    const w = bar.offsetWidth || 880
    const h = bar.offsetHeight || 120
    const maxLeft = Math.max(4, window.innerWidth - w - 4)
    const maxTop = Math.max(4, window.innerHeight - h - 4)
    const x = Math.min(Math.max(4, left), maxLeft)
    const y = Math.min(Math.max(4, top), maxTop)
    bar.style.left = Math.round(x) + "px"
    bar.style.top = Math.round(y) + "px"
    bar.style.bottom = "auto"
}

function f16_ab_bindDrag(bar) {
    const handle = bar.querySelector(".ab_head")
    if (!handle || handle.dataset.dragBound === "1")
        return
    handle.dataset.dragBound = "1"
    let startX = 0, startY = 0, originLeft = 0, originTop = 0, dragging = false

    handle.addEventListener("pointerdown", (evt) => {
        // 别把标题栏上的按钮算成拖动
        if (evt.target.closest("button"))
            return
        const box = bar.getBoundingClientRect()
        originLeft = box.left
        originTop = box.top
        startX = evt.clientX
        startY = evt.clientY
        dragging = true
        handle.classList.add("dragging")
        try { handle.setPointerCapture(evt.pointerId) } catch (error) { /* 老浏览器 */ }
        evt.preventDefault()
    })

    handle.addEventListener("pointermove", (evt) => {
        if (!dragging)
            return
        f16_ab_place(bar, originLeft + (evt.clientX - startX), originTop + (evt.clientY - startY))
    })

    const finish = (evt) => {
        if (!dragging)
            return
        dragging = false
        handle.classList.remove("dragging")
        try { handle.releasePointerCapture(evt.pointerId) } catch (error) { /* 同上 */ }
        f16_ab_savePos(bar)
    }
    handle.addEventListener("pointerup", finish)
    handle.addEventListener("pointercancel", finish)
}

function f16_ab_applyCollapsed(bar) {
    let collapsed = false
    try { collapsed = localStorage.getItem("f16-rtt/action-bar-collapsed") === "1" } catch (error) { collapsed = false }
    bar.classList.toggle("collapsed", collapsed)
    const button = bar.querySelector(".ab_collapse")
    if (button) {
        button.textContent = collapsed ? "+" : "—"
        button.title = collapsed ? "展开操作面板" : "收起操作面板"
    }
}

function renderActions() {
    const bar = document.getElementById("action_bar")
    if (!bar)
        return
    const actions = (typeof view !== "undefined" && view && view.actions) || {}
    const entries = Object.entries(actions)

    // 没有可选动作时把操作面板收起来，给地图让位
    if (!entries.length) {
        bar.hidden = true
        bar.replaceChildren()
        return
    }
    bar.hidden = false
    bar.replaceChildren()

    const head = document.createElement("div")
    head.className = "ab_head"
    const title = document.createElement("span")
    title.className = "ab_title"
    // 面板原来只写「操作」两个字，一局里同型机有好几架时根本不知道在操作谁 ✗
    // 现在带上阵营 + 番号（和地图上的高亮圈、日志里的 #n 是同一套编号 ✓）
    const curUnit = (typeof view !== "undefined" && view && Array.isArray(view.aircraft))
        ? view.aircraft.find(a => a.id === view.currentAircraftId) : null
    if (curUnit) {
        const side = curUnit.owner === "Red" ? "红" : "蓝"
        const no = document.createElement("b")
        no.className = "ab_title_no side-" + String(curUnit.owner || "").toLowerCase()
        no.textContent = side + (curUnit.id + 1)
        title.appendChild(no)
        const nm = document.createElement("span")
        nm.className = "ab_title_name"
        nm.textContent = (curUnit.name && curUnit.name.zh) || ""
        title.appendChild(nm)
    } else {
        title.textContent = "操作"
    }
    head.appendChild(title)
    const prompt = document.createElement("span")
    prompt.className = "ab_prompt"
    prompt.textContent = (typeof view !== "undefined" && view && view.prompt) || ""
    head.appendChild(prompt)

    // 收起 / 展开：同一个按钮切换。
    // 原来只做"收起"，收起来之后只剩一个 — 按钮却没有展开入口，
    // 玩家只能刷新页面才能把面板弄回来。
    const collapse = document.createElement("button")
    collapse.type = "button"
    collapse.className = "ab_collapse"
    collapse.onclick = (evt) => {
        evt.stopPropagation()
        const next = !bar.classList.contains("collapsed")
        bar.classList.toggle("collapsed", next)
        collapse.textContent = next ? "+" : "—"
        collapse.title = next ? "展开操作面板" : "收起操作面板"
        try { localStorage.setItem("f16-rtt/action-bar-collapsed", next ? "1" : "0") } catch (error) { /* 忽略 */ }
    }
    head.appendChild(collapse)

    // 性能卡条：当前飞机的机型、飞行状态与三项数值（规则 6.0）
    const perf = currentPerformance()
    if (perf) {
        const card = document.createElement("span")
        card.className = "ab_perf"
        const names = perf.name || {}
        const stateId = perf.selectedFlightStateId || perf.flightStateId
        card.innerHTML = '<b>' + escapeHtml(names.zh || perf.aircraftTypeId) + '</b>' +
            '<span class="ab_perf_state">' + escapeHtml(flightStateLabel(stateId)) + '</span>' +
            '<span class="ab_perf_nums">' + escapeHtml(profileText(perf.current)) + '</span>'
        head.appendChild(card)
    }
    bar.appendChild(head)
    f16_ab_bindDrag(bar)
    f16_ab_applyCollapsed(bar)
    f16_ab_restorePos(bar)

    const controls = document.createElement("div")
    controls.className = "ab_controls"
    bar.appendChild(controls)

    // ★ 移动刚结束时先把"够得着谁"摆出来。
    //   原来 post_move_attack 阶段什么都不显示（attackTargets 只在这之后的
    //   阶段才下发），玩家挪完飞机完全不知道能不能打得到，只能把每种武器
    //   点一遍试 ✗
    if (view.attackTargets && view.attackTargets.allWeapons) {
        const preview = document.createElement("div")
        preview.className = "ab_preview"
        const at = view.attackTargets
        const groups = at.groups || []
        const head = document.createElement("span")
        head.className = "ab_preview_head"
        head.textContent = "本机现在可以攻击："
        preview.appendChild(head)
        if (!groups.length) {
            const none = document.createElement("span")
            none.className = "ab_preview_none"
            none.textContent = "没有任何目标在射程与方位内 —— 选「不攻击，继续」结束本机。"
            preview.appendChild(none)
        } else {
            const WNAME = { gun: "航炮", hs: "HS 导弹", rh: "RH 导弹" }
            const ASPECT = { front: "前方", front_side: "前方侧面", rear_side: "后方侧面", rear: "后方" }
            for (const g of groups) {
                const line = document.createElement("div")
                line.className = "ab_preview_line"
                const tag = document.createElement("span")
                tag.className = "ab_preview_w ab_preview_w_" + g.weapon
                tag.textContent = WNAME[g.weapon] || g.weapon
                line.appendChild(tag)
                for (const t of g.targets) {
                    const bits = []
                    if (t.name && t.name.zh) bits.push((t.owner === "Red" ? "红" : "蓝") + (t.id + 1) + " " + t.name.zh)
                    if (Number.isInteger(t.range)) bits.push("距离 " + t.range)
                    if (Number.isInteger(t.altitudeDifference)) bits.push("高度差 " + t.altitudeDifference)
                    if (t.aspect) bits.push(ASPECT[t.aspect] || t.aspect)
                    if (Number.isInteger(t.threshold)) bits.push("判定值 " + t.threshold)
                    const chip = document.createElement("span")
                    chip.className = "ab_preview_t"
                    chip.textContent = bits.join(" · ")
                    chip.title = "点「" + (WNAME[g.weapon] || g.weapon) + "」按钮选这个目标"
                    line.appendChild(chip)
                }
                preview.appendChild(line)
            }
        }
        controls.appendChild(preview)
    }

    for (const [name, values] of entries) {
        const label = actionLabel(name)

        // 无参动作：点一下即发
        if (!Array.isArray(values) || !values.length) {
            const button = makeActionButton(label, "ab_action", () => send_action(name))
            // 「继续」类动作不改任何状态，只是推进阶段 —— 把后果写进 title
            if (name === "skip_attack")
                button.title = "本机本回合不发动攻击，直接轮到下一架。" +
                    (getAvailableAttackWeaponsOfCurrent() ? "（本机有可打的目标，也可以选「攻击武器」）" : "（本机当前没有可打的目标，这是正常流程）")
            if (name === "skip_rh_launch")
                button.title = "本机本阶段不发射RH导弹，轮到下一架。已在导引中的导弹不受影响。"
            if (name === "resolve_rh")
                button.title = "到点必判（规则 14.2.2(1)：发射后的下一个回合判定）。" +
                    "先检查锁定是否仍成立：目标仍在本机前方、高度差 <=3、且距离 4 格以上 —— " +
                    "任一不满足则导弹自动解除，不掷骰。三条都成立才掷 2D6，点数 <= 判定值即击落。"
            if (name === "abort_rh_guidance")
                button.title = "主动放弃这枚导弹：不掷骰、直接作废，锁定标记从目标取下，" +
                    "本机立刻恢复可攻击（规则 14.2(4)）。选了它就等于不要这次命中的机会。"
            if (name === "clear_radar_lock")
                button.title = "取下本机放在目标上的锁定标记。基本规则下这个标记是发射时自动放的。"
            // ★ 特殊机动（规则 11.0）——这两个按钮只在**资格满足的那一刻**才出现，
            //   不解释清楚的话玩家根本不知道它是什么、为什么冒出来 ✗
            if (name === "finish_with_immelmann")
                button.title = "殷麦曼回旋（爬升反转）：本回合按急速爬升系正常走完移动/爬升/回旋后点它，" +
                    "朝向立刻反转 180 度，飞行状态移到「水平直行」。" +
                    "前提：本回合与上一回合都选的是急速爬升系（规则 11.2）。受轰炸或损伤时不能实施。"
            if (name === "finish_with_split_s")
                button.title = "分裂 S（半滚倒转、下降反转）：本回合按急速下降系正常走完后点它，" +
                    "朝向立刻反转 180 度，飞行状态移到「水平直行」。" +
                    "前提：本回合与上一回合都选的是急速下降系（规则 11.3）。受轰炸或损伤时不能实施。"
            if (name === "rudder_roll_left" || name === "rudder_roll_right")
                button.title = "侧舵滚转：不改变机头朝向，斜着滑进侧前方格，可以和直行混用。" +
                    "前提：本回合与上一回合都是「水平直行」或「下降直行」（规则 11.4）。受轰炸或损伤时不能实施。"
            // 移动类动作标注剩余移动力 / 回旋次数，玩家不用自己数
            const plan = (typeof view !== "undefined" && view && view.movement) || null
            // ★ 「改变高度」看不出是升是降、还剩几层。
            //   方向其实不用玩家选 —— flight-movement 里是
            //     const step = plan.altitudeRemaining > 0 ? 1 : -1
            //   由所选飞行状态（爬升/下降）定死，这个按钮只是**消耗一层**。
            //   所以不能拆成两个按钮（会诱导玩家以为能随便选方向），
            //   但可以把方向和剩余额度写进标签。
            if (name === "altitude_step" && plan && Number.isInteger(plan.altitudeRemaining) && plan.altitudeRemaining !== 0) {
                const up = plan.altitudeRemaining > 0
                const left = Math.abs(plan.altitudeRemaining)
                button.textContent = (up ? "爬升 1 层" : "下降 1 层") + "（剩 " + left + "）"
                button.title = (up ? "本回合还要爬升 " : "本回合还要下降 ") + left + " 层。"
                    + "方向由所选飞行状态决定，不能改成" + (up ? "下降" : "爬升") + "。"
            }
            if (plan && (name === "move_forward" || name === "finish_move" || name.indexOf("turn_") === 0 || name.indexOf("rudder_") === 0)) {
                const remain = plan.movementRemaining
                const turns = plan.turnsRemaining
                button.title = "剩余移动力 " + remain + "，剩余回旋 " + turns
                if (name === "move_forward" && typeof remain === "number")
                    button.textContent = label + "（剩 " + remain + "）"
                if ((name === "turn_left" || name === "turn_right") && typeof turns === "number")
                    button.textContent = label + "（剩 " + turns + "）"
            }
            controls.appendChild(button)
            continue
        }

        const group = document.createElement("div")
        group.className = "ab_group"
        const cap = document.createElement("span")
        cap.className = "ab_cap"
        cap.textContent = label
        group.appendChild(cap)

        // 格号类动作直接在地图上点，不列下拉（规则 4.1-3：部署就是在图上指格子）
        if (HEX_VALUED_ACTIONS.indexOf(name) >= 0) {
            const hint = document.createElement("span")
            hint.className = "ab_map_hint"
            hint.textContent = "在地图上点击要部署的格子（" + values.length + " 个可选）"
            group.appendChild(hint)
            controls.appendChild(group)
            continue
        }

        // 飞行状态表（规则 5.3）：25 格本来就是 5x5 的操纵杆位置图，
        // 摊成下拉完全丢掉了"位置"的含义，所以单独渲染成可点网格。
        if (name === "flight_state" || name === "choose_flight_state") {
            group.appendChild(buildFlightStateGrid(values, name))
            // 格子里只有三个数字，含义集中写一条图例，不在 25 个格子里重复
            const legend = document.createElement("span")
            legend.className = "fs_legend"
            legend.innerHTML =
                '<span class="fs_key fs_key_current"></span>当前' +
                '<span class="fs_key fs_key_go"></span>本次可达' +
                '<span class="fs_key fs_key_no"></span>不可达' +
                '<span class="fs_num_hint">格内数值＝移动力 / 高度变化 / 回旋次数</span>'
            group.appendChild(legend)
            controls.appendChild(group)
            continue
        }

        if (values.length <= 12) {
            // 少量取值：铺成一排，一点即发（航向 6 个、高度若干）
            // 性能卡上的三项数值也在这里选，标出"这一项是什么"。
            const unitHint = { movement_value: "移动力", altitude_change: "高度变化", turn_value: "回旋次数" }[name]
            for (const value of values) {
                const button = makeActionButton(
                    choiceLabel(name, value), "ab_choice",
                    () => send_action(name, coerceActionValue(name, value)))
                // 目标按钮补上射程/高度差，省得玩家自己去数格
                if (TARGET_VALUED_ACTIONS.indexOf(name) >= 0) {
                    const t = (view && view.attackTargets && view.attackTargets.targets || [])
                        .find(x => x.id === Number(value))
                    if (t) {
                        const bits = []
                        if (Number.isInteger(t.range)) bits.push("距离 " + t.range)
                        if (Number.isInteger(t.altitudeDifference)) bits.push("高度差 " + t.altitudeDifference)
                        if (t.aspect) bits.push({ front: "前方", front_side: "前方侧面", rear_side: "后方侧面", rear: "后方" }[t.aspect] || t.aspect)
                        if (Number.isInteger(t.threshold)) bits.push("判定值 " + t.threshold)
                        if (bits.length) button.title = bits.join(" · ")
                    }
                }
                if (unitHint)
                    button.title = unitHint + " " + value + "（性能卡：" + profileText(currentPerformance() && currentPerformance().current) + "）"
                group.appendChild(button)
            }
        } else {
            // 取值太多：下拉 + 确认
            const select = document.createElement("select")
            select.setAttribute("aria-label", label)
            for (const value of values) {
                const option = document.createElement("option")
                option.value = String(value)
                option.textContent = choiceLabel(name, value)
                select.appendChild(option)
            }
            group.appendChild(select)
            group.appendChild(makeActionButton("确认" + label, "ab_confirm",
                () => send_action(name, coerceActionValue(name, select.value))))
        }
        controls.appendChild(group)
    }
}

// ---------------------------------------------------------------------------
// 回合进度 -> aside 的 #turn_info（平台约定的位置）
// ---------------------------------------------------------------------------

// 把一条胜利子条件说成人话，并带上实时进度
function victoryPartLabel(part, view) {
    const units = Array.isArray(view.aircraft) ? view.aircraft : []
    const role = part.side ? (view.factions ? (Object.keys(view.factions).find(r => r === part.side) || part.side) : part.side) : null
    const mine = units.filter(a => a.owner === part.side)
    const foes = units.filter(a => a.owner !== part.side)
    const down = list => list.filter(a => a.status === "destroyed" || a.crashed).length
    const hurt = list => list.filter(a => a.status === "destroyed" || a.crashed || a.status === "damaged" || a.damageState === "damaged").length
    if (part.type === "enemy_destroyed_at_least")
        return "击落敌机 " + down(foes) + " / " + part.count + " 架"
    if (part.type === "enemy_hit_all")
        return "击落或损伤敌机 " + hurt(foes) + " / " + foes.length + " 架"
    if (part.type === "own_losses_less_than")
        return "己方被击落 " + down(mine) + " / 需少于 " + part.count + " 架"
    if (part.type === "own_undamaged")
        return "己方保持无损" + (hurt(mine) === 0 ? "（当前无损）" : "（已有 " + hurt(mine) + " 架受损/损失）")
    if (part.type === "own_exited_at_least") {
        const gone = mine.filter(a => a.exited && !a.crashed && a.status !== "destroyed").length
        return "脱离地图 " + gone + " / " + part.count + " 架" + (part.aircraftType ? "（" + part.aircraftType + "）" : "")
    }
    if (part.type === "own_reached_column")
        return "抵达指定列（无伤）"
    return null
}

function renderTurnInfo() {
    const host = document.getElementById("turn_info")
    if (!host)
        return
    if (typeof view === "undefined" || !view) {
        host.replaceChildren()
        return
    }
    const turn = Number.isFinite(view.turn) ? view.turn : 1
    const limit = Number.isFinite(view.turnLimit) ? view.turnLimit : null
    const phase = phaseLabel(typeof view.phase === "string" ? view.phase : (view.state || "-"))
    const active = typeof view.active === "string" ? view.active : "None"
    const pct = limit ? Math.min(100, Math.round((turn / limit) * 100)) : 0
    const current = Array.isArray(view.aircraft)
        ? view.aircraft.find(a => a.id === view.currentAircraftId)
        : null

    let html = '<div class="turn_bar"><i style="width:' + pct + '%"></i></div>' +
        '<div class="turn_line"><span class="turn_k">回合</span><span class="turn_v">' +
        turn + (limit ? " / " + limit : "") + '</span></div>' +
        '<div class="turn_line"><span class="turn_k">阶段</span><span class="turn_v">' + escapeHtml(phase) + '</span></div>' +
        '<div class="turn_line"><span class="turn_k">当前</span><span class="turn_v ' + sideClass(active) + '">' +
        sideLabel(active) + (current ? " " + (current.id + 1) + " " + escapeHtml(aircraftNameShort(current)) : "") +
        '</span></div>'

    if (view.factions) {
        const parts = Object.values(view.factions)
        if (parts.length)
            html += '<div class="turn_line"><span class="turn_k">阵营</span><span class="turn_v">' +
                escapeHtml(parts.join(" vs ")) + '</span></div>'
    }
    // ★ 比分 / 条件进度：按**这个剧本怎么判胜负**来显示。
    //
    //   有分数制的剧本显示比分（实时，打掉一架立刻变）。
    //   没有分数制的（贝卡高原、81129、后卫行动…）本来显示"0 : 0" ——
    //   玩家打掉敌机比分纹丝不动，以为计分坏了 ✗ 其实那些剧本压根没有分数，
    //   靠的是条件胜利。所以那种剧本改显示**条件进度**。
    const hasScoreTable = (() => {
        const sc = view.scenarioBrief && view.scenarioBrief.scoring
        if (!sc) return false
        if (Number(sc.destroyed) > 0 || Number(sc.damaged) > 0) return true
        if (sc.perSide) return Object.values(sc.perSide).some(x => Number(x.destroyed) > 0 || Number(x.damaged) > 0)
        return false
    })()
    if (hasScoreTable && view.scores)
        html += '<div class="turn_line"><span class="turn_k">比分</span><span class="turn_v">' +
            view.scores.player1 + " : " + view.scores.player2 + '</span></div>'

    const progress = view.victoryProgress
    if (Array.isArray(progress) && progress.length) {
        const byRole = view.factions || {}
        for (const entry of progress) {
            const who = byRole[entry.result] || entry.result || ""
            const cls = entry.met ? "vp_met" : "vp_open"
            html += '<div class="turn_line vp_line ' + cls + '">' +
                '<span class="turn_k">胜利</span>' +
                '<span class="turn_v">' + escapeHtml(who) + " " +
                (entry.met ? "✓ 已达成" : "…") + "</span></div>"
            if (entry.message)
                html += '<div class="vp_msg">' + escapeHtml(entry.message) + "</div>"
            // 拆开每条子条件的实时进度
            for (const part of entry.parts || []) {
                const label = victoryPartLabel(part, view)
                if (!label) continue
                html += '<div class="vp_part ' + (part.met ? "vp_met" : "") + '">' +
                    (part.met ? "✓ " : "· ") + escapeHtml(label) + "</div>"
            }
        }
    }
    if (view.victory)
        html += '<div class="turn_line victory">' + escapeHtml(String(view.victory)) + '</div>'

    // 双方单位一览（紧凑），与上面板的"飞机面板"互补
    if (Array.isArray(view.aircraft)) {
        const rows = view.aircraft.map(a => {
            const cls = "ti_unit " + sideClass(a.owner) +
                (a.id === view.currentAircraftId ? " current" : "") +
                (a.crashed || a.exited || a.status === "exited" ? " gone" : "")
            const heading = (a.heading === null || a.heading === undefined) ? "—"
                : (typeof F16MapGeometry !== "undefined" ? F16MapGeometry.internalHeadingToPaper(a.heading) : a.heading)
            return '<div class="' + cls + '">' +
                '<span class="ti_no">' + sideLabel(a.owner) + (a.id + 1) + '</span>' +
                '<span class="ti_name">' + escapeHtml(aircraftNameShort(a)) + '</span>' +
                '<span class="ti_hex">' + escapeHtml(aircraftHex(a)) + '</span>' +
                '<span class="ti_alt">' + (a.altitude === null || a.altitude === undefined ? "—" : a.altitude) + '</span>' +
                '<span class="ti_hdg">' + heading + '</span>' +
                '</div>'
        }).join("")
        html += '<div class="ti_list">' + rows + '</div>'
    }

    host.innerHTML = html
}

// ---------------------------------------------------------------------------
// 平台回调
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// 窗口尺寸变化的兜底重排
//
// 高度表的 top/bottom 是按当时的 header / main / footer 实测坐标算出来、
// 写进 inline style 的。没有这个监听的话，先宽后窄（或先窄后宽）时
// 高度表会保持旧的像素高度 —— 窄屏下就一直铺到页面底部，把侧边栏整个盖住。
// 平台不提供 resize 回调（只按名字找 on_init / on_update / on_log …），
// 所以在这里自己挂一个。
// ---------------------------------------------------------------------------

let f16_resize_timer = null

function f16_on_window_resize() {
    if (f16_resize_timer)
        clearTimeout(f16_resize_timer)
    // 去抖：拖动窗口时 resize 会连续触发，每次都重画会卡
    f16_resize_timer = setTimeout(function () {
        f16_resize_timer = null
        try { renderAltitudeStrip() } catch (error) { /* 视图还没准备好 */ }
        try { if (rendered_map_model) { applyMapSize(rendered_map_model); renderUnitLayer(); renderTrailLayer() } } catch (error) { /* 同上 */ }
    }, 160)
}

if (typeof window !== "undefined" && !window.__f16_resize_bound) {
    window.__f16_resize_bound = true
    window.addEventListener("resize", f16_on_window_resize)
    window.addEventListener("orientationchange", f16_on_window_resize)
}


// ---------------------------------------------------------------------------
// 剧本描述弹窗
//
// 内容全部来自 data/scenarios.js —— 和规则引擎用的是同一份数据，
// 不会出现「弹窗里写的和实际跑的不一样」。
// 原来这个位置是「飞机面板」，但那些数据侧边栏本来就有；
// 开局真正缺的是「这个剧本要干什么、飞机摆在哪、怎么算赢」。
// ---------------------------------------------------------------------------

const DEPLOY_ZONE_TEXT = {
    anywhere: "任意格",
    edge: "任意边缘",
    "edge:left": "左侧边缘（00XX 列）",
    "edge:right": "右侧边缘",
    "edge:top": "上边缘",
    "edge:bottom": "下边缘"
}

function deployText(rule) {
    if (!rule) return "—"
    const bits = []
    const mapId = String.fromCharCode(65 + (rule.mapIndex || 0))
    bits.push("地图 " + mapId)
    if (rule.zone && rule.zone !== "anywhere") bits.push(DEPLOY_ZONE_TEXT[rule.zone] || rule.zone)
    else bits.push("任意格")
    if (Number.isInteger(rule.edgeWithin)) bits.push("离边缘 " + rule.edgeWithin + " 格以内")
    if (Number.isInteger(rule.columnFromLeftWithin)) bits.push("左侧 " + rule.columnFromLeftWithin + " 列以内")
    if (Number.isInteger(rule.columnFromRightWithin)) bits.push("右侧 " + rule.columnFromRightWithin + " 列以内")
    if (Number.isInteger(rule.columnMin) && Number.isInteger(rule.columnMax) && rule.columnMin === rule.columnMax)
        bits.push("第 " + rule.columnMin + " 列")
    else {
        if (Number.isInteger(rule.columnMin)) bits.push("第 " + rule.columnMin + " 列起")
        if (Number.isInteger(rule.columnMax)) bits.push("第 " + rule.columnMax + " 列止")
    }
    if (Number.isInteger(rule.centerWithin)) bits.push("地图中心 " + rule.centerWithin + " 格以内")
    if (Number.isInteger(rule.minimumEnemyDistance)) bits.push("离敌机 " + rule.minimumEnemyDistance + " 格以上")
    if (Number.isInteger(rule.friendlyWithin)) bits.push("与友机 " + rule.friendlyWithin + " 格以内")
    if (Number.isInteger(rule.entryTurn)) bits.push("第 " + rule.entryTurn + " 回合进入")
    if (Number.isInteger(rule.fixedHeading)) bits.push("机头朝指北针 " + rule.fixedHeading)
    return bits.join("，")
}

// 初始高度的说明文字。
//
// ★ 这里必须覆盖 scenario-framework 的**全部**模式。
//   之前只写了 shared_roll / per_unit_roll / choice(min,max) / fixed 四种，
//   另外三种（same_as_previous / base_spread / capped_roll）直接落到 `return spec.mode`，
//   剧本弹窗里就显示英文下划线名字 —— 和动作按钮漏译是同一类问题。
//   choice 还有第二种写法（relativeTo + spread），之前会显示「自选 undefined~undefined」。
// 掷骰的修正值。剧本数据里 modifier 不总是有 ——
// 金门 1967 的 F-104 是 { mode: "capped_roll", dice: 3, take: "max", capBySide: ... }，
// 没有 modifier，直接拼字符串就会写成「掷 3D6+undefined」✗
function rollModifier(modifier) {
    return Number.isFinite(modifier) ? (modifier >= 0 ? "+" + modifier : String(modifier)) : ""
}

function altitudeText(spec) {
    if (!spec) return "—"
    const same = spec.sameForForce ? "（全队同高）" : ""
    if (spec.mode === "shared_roll")
        return "掷 " + spec.dice + "D" + spec.sides + rollModifier(spec.modifier) + "（同型同高）"
    if (spec.mode === "per_unit_roll")
        return "每机掷 " + spec.dice + "D" + spec.sides + rollModifier(spec.modifier) + same
    if (spec.mode === "choice") {
        if (Number.isInteger(spec.min) && Number.isInteger(spec.max))
            return "自选 " + spec.min + "~" + spec.max + same
        if (spec.relativeTo)
            return "自选，在" + "对方" + "高度 ±" + spec.spread + " 层内" + same
        return "自选" + (spec.bookText ? "（" + spec.bookText + "）" : "") + same
    }
    if (spec.mode === "fixed")
        return "固定 " + (spec.bookLevel || spec.level) + (spec.bookNote ? "（书 " + spec.bookLevel + "，超出高度表已夹取）" : "")
    if (spec.mode === "same_as_previous")
        return "同前一批（全队同高）"
    if (spec.mode === "same_as_side")
        return "与同阵营同高"
    if (spec.mode === "base_spread")
        return "掷 " + spec.dice + "D" + spec.sides + rollModifier(spec.modifier) + "，对方高度 ±" + spec.spread + " 层内" + same
    if (spec.mode === "capped_roll")
        return "掷 " + spec.dice + "D" + spec.sides + rollModifier(spec.modifier) + "，上限 " + spec.max + "（同型同高）"
    return spec.mode
}

// 结构化胜利条件的白话渲染。
//
// 剧本书每个剧本的 (5) 是一段话（victoryText），引擎实际判的是 victory.conditions
// 里那几条 { type, side, count, ... }。以前只把整段话摊出来，玩家对不上账 ✗
// 现在两边都显示：整段话讲意图，逐条讲判定。
//
// 数据里实际只用到三种 type（2026-10-15 统计）：
//   own_exited_at_least      己方 N 架飞离地图
//   enemy_destroyed_at_least 击落敌方 N 架
//   own_undamaged            己方全部无损
function victoryConditionText(cond, factionOf) {
    if (!cond) return ""
    const who = factionOf && cond.side ? factionOf(cond.side) : (cond.side || "")
    const n = cond.count
    if (cond.type === "own_exited_at_least") {
        const parts = [who + " 有 " + n + " 架"]
        if (cond.aircraftType) parts.push("（" + cond.aircraftType + "）")
        if (cond.undamaged) parts.push("毫发无损地")
        if (cond.mapIndex !== undefined && cond.mapIndex !== null)
            parts.push("从地图 " + String.fromCharCode(65 + Number(cond.mapIndex)) + " 的" +
                ({ left: "左", right: "右", top: "上", bottom: "下" }[cond.edge] || cond.edge || "") + "侧")
        parts.push("飞离地图")
        return parts.join("")
    }
    if (cond.type === "enemy_destroyed_at_least")
        return who + " 击落敌方 " + n + " 架"
    if (cond.type === "own_undamaged")
        return who + " 全部处于无损状态"
    return who + " " + cond.type + (n === undefined ? "" : " " + n)
}

function victoryEntryText(entry, factionOf) {
    const list = (entry.all || []).map(c => victoryConditionText(c, factionOf)).filter(Boolean)
    return list.join("，且 ")
}

// ---------------------------------------------------------------------------
// 参考表（规则速查）
//
// 内容就是 info/reference.html 那份，搬进弹窗 —— 打表时不用来回切标签页。
// ---------------------------------------------------------------------------
const REFERENCE_SECTIONS = [
    ["回合流程", "ol", ["行动顺序决定阶段", "移动飞行状态标记阶段", "飞机移动、攻击阶段",
        "RH 导弹命中判定阶段", "RH 导弹发射阶段"]],
    ["行动顺序", "ul", ["按回合开始时的高度由低到高行动。",
        "同一方多架飞机同高度时，由所属玩家决定顺序。",
        "双方飞机同高度时，玩家 1 先行动。",
        "后续阶段沿用第 1 阶段顺序，不因本回合高度变化重新排序。"]],
    ["基础移动", "ul", ["飞机只能朝机头正前方移动。", "每进入一格消耗 1 点移动力。",
        "一次回旋改变 60 度；同一格只能回旋一次。", "再次回旋前至少直行一格。",
        "同一行动中多次回旋必须保持同一方向。"]],
    ["损伤规则", "ul", ["损伤飞机只能在飞行状态表中央九格中选择状态。",
        "无法返回中央九格时因损伤坠机。", "已损伤飞机再次得到损伤结果时被击落。",
        "损伤飞机不能实施特殊机动。"]]
]

const REFERENCE_ATTACKS = [
    ["机炮", "移动结束后立即攻击", "最大射程 2 格；高度差不超过 1。"],
    ["HS 导弹", "移动结束后立即发射", "目标在攻击机前方；攻击机在目标后方；高度差不超过 2。"],
    ["RH 导弹", "发射阶段发射，下一回合判定并需持续导引",
        "目标在攻击机前方；命中判定时目标距离至少 4 格，高度差不超过 3 层。"]
]

// 规则 11.0：三种特殊机动，各自的「前提 / 怎么触发 / 效果 / 之后」
//
// ★ 原来这表最要命的一处省略：只写"回合开始和本回合均选择相应急速爬升状态"，
//   没点明**必须在前一个回合就把状态选好**（规则 11.2(1) 原文「必须在前一个回合
//   将飞行状态选定为…」）。玩家看着这行根本不知道该怎么准备 ✗
//   另外也没说"在哪一步按按钮" —— 全部补上 ✓
// 辅助表用的完整版（五列）。参考表那边是精简版（四列），
// 两处内容要对得上 —— 改这里记得同步 REFERENCE_MANEUVERS。
const SPECIAL_MANEUVERS = [
    ["殷麦曼回旋\n（爬升反转）",
     "上一回合：选「急速爬升直行」或「急速爬升左/右回旋」\n本回合：仍选急速爬升系",
     "照常移动、爬升、回旋，把数值走完后点操作面板的【殷麦曼回旋并结束】",
     "朝向立刻反转 180 度",
     "飞行状态移到「水平直行」"],
    ["分裂 S\n（半滚倒转、下降反转）",
     "上一回合：选「急速下降直行」或「急速下降左/右回旋」\n本回合：仍选急速下降系",
     "照常移动、下降、回旋，把数值走完后点【分裂 S 并结束】",
     "朝向立刻反转 180 度",
     "飞行状态移到「水平直行」"],
    ["侧舵滚转",
     "上一回合与本回合：都是「水平直行」或「下降直行」",
     "移动过程中点【左侧舵滚转】或【右侧舵滚转】—— 不改机头朝向，斜着滑进侧前方格，可与直行混用",
     "位置侧移一格，朝向不变",
     "飞行状态移到「水平直行」"]
]

const REFERENCE_MANEUVERS = [
    ["殷麦曼回旋（爬升反转）",
     "上一回合就选好「急速爬升直行」或「急速爬升左/右回旋」；本回合仍选急速爬升系。",
     "照常移动、爬升、回旋，走完全部数值后点「殷麦曼回旋并结束」—— 朝向立刻反转 180 度。",
     "飞行状态移到水平直行。"],
    ["分裂 S（半滚倒转、下降反转）",
     "上一回合就选好「急速下降直行」或「急速下降左/右回旋」；本回合仍选急速下降系。",
     "照常移动、下降、回旋，走完全部数值后点「分裂 S 并结束」—— 朝向立刻反转 180 度。",
     "飞行状态移到水平直行。"],
    ["侧舵滚转",
     "上一回合与本回合都是「水平直行」或「下降直行」。",
     "不改变朝向斜着滑进侧前方格，可以与直行混用（按钮是「左侧舵滚转」/「右侧舵滚转」）。",
     "飞行状态移到水平直行。"]
]

function renderReferenceDialog() {
    const body = document.getElementById("reference_body")
    if (!body || body.dataset.rendered === "1")
        return
    const esc = escapeHtml
    let html = ""
    for (const [title, tag, items] of REFERENCE_SECTIONS)
        html += '<section class="chart_section"><h3>' + esc(title) + '</h3><' + tag + ' class="rf_list">' +
            items.map(x => '<li>' + esc(x) + '</li>').join("") + '</' + tag + '></section>'

    html += '<section class="chart_section"><h3>攻击方式对照</h3><table class="chart_table"><thead><tr>' +
        '<th>方式</th><th>时机</th><th>条件</th></tr></thead><tbody>'
    for (const row of REFERENCE_ATTACKS)
        html += '<tr>' + row.map((c, i) => '<td' + (i === 0 ? ' class="rf_kind"' : '') + '>' + esc(c) + '</td>').join("") + '</tr>'
    html += '</tbody></table></section>'

    html += '<section class="chart_section"><h3>特殊机动</h3>' +
        '<p class="rf_note">规则 11.0：<b>前提、实施方法、实施后的限制三条都要满足</b>才能做。' +
        '受轰炸或损伤的飞机不能实施特殊机动。' +
        '下面的按钮只在<b>资格满足的那一刻</b>出现在操作面板上 —— ' +
        '所以它突然冒出来是正常的，不是 bug。</p>' +
        '<table class="chart_table"><thead><tr>' +
        '<th>机动</th><th>前提（上一回合就要准备）</th><th>怎么触发</th><th>之后</th></tr></thead><tbody>'
    for (const row of REFERENCE_MANEUVERS)
        html += '<tr>' + row.map((c, i) => '<td' + (i === 0 ? ' class="rf_kind"' : '') + '>' + esc(c) + '</td>').join("") + '</tr>'
    html += '</tbody></table></section>'

    html += '<section class="chart_section"><h3>完整规则</h3><div class="rf_links">' +
        '<a href="info/rules.html" target="_blank">规则全文</a>' +
        '<a href="info/reference.html" target="_blank">网页版速查</a></div></section>'

    body.innerHTML = html
    body.dataset.rendered = "1"
}

function bindReferenceDialog() {
    const button = document.getElementById("reference_button")
    const dialog = document.getElementById("reference_dialog")
    const close = document.getElementById("reference_close")
    if (!button || !dialog)
        return
    button.onclick = () => {
        const willShow = dialog.hidden
        if (willShow) renderReferenceDialog()
        dialog.hidden = !willShow
        button.classList.toggle("active", willShow)
    }
    if (close) close.onclick = () => { dialog.hidden = true; button.classList.remove("active") }
}

// ---------------------------------------------------------------------------
// 弹窗拖动
//
// 三个弹窗（参考表 / 辅助表 / 剧本描述）都是 position:fixed + translateX(-50%)，
// 一拖就得先把 transform 摘掉、改用 left/top 定位，否则会和 translate 叠加。
// 拖动范围夹在视口内，标题栏不许拖出屏幕（拖丢了就再也抓不回来）。
// ---------------------------------------------------------------------------
function makeDialogDraggable(dialog) {
    const handle = dialog.querySelector(".dialog_header")
    if (!handle || dialog.dataset.draggable === "1")
        return
    dialog.dataset.draggable = "1"
    let startX = 0, startY = 0, baseX = 0, baseY = 0, dragging = false

    const onDown = (evt) => {
        if (evt.button !== 0) return
        const rect = dialog.getBoundingClientRect()
        // 从 translateX 定位切换到 left/top 定位
        dialog.style.transform = "none"
        dialog.style.left = rect.left + "px"
        dialog.style.top = rect.top + "px"
        dialog.style.margin = "0"
        startX = evt.clientX; startY = evt.clientY
        baseX = rect.left; baseY = rect.top
        dragging = true
        dialog.classList.add("dragging")
        evt.preventDefault()
    }
    const onMove = (evt) => {
        if (!dragging) return
        const w = dialog.offsetWidth, h = dialog.offsetHeight
        // 至少留 60px 在视口里，免得拖丢
        const nx = Math.min(Math.max(baseX + evt.clientX - startX, 60 - w), window.innerWidth - 60)
        const ny = Math.min(Math.max(baseY + evt.clientY - startY, 0), window.innerHeight - 32)
        dialog.style.left = nx + "px"
        dialog.style.top = ny + "px"
    }
    const onUp = () => {
        if (!dragging) return
        dragging = false
        dialog.classList.remove("dragging")
    }
    handle.addEventListener("pointerdown", onDown)
    window.addEventListener("pointermove", onMove)
    window.addEventListener("pointerup", onUp)
    window.addEventListener("pointercancel", onUp)
}

function makeAllDialogsDraggable() {
    for (const id of ["reference_dialog", "charts_dialog", "scenario_dialog"]) {
        const el = document.getElementById(id)
        if (el) makeDialogDraggable(el)
    }
}

// 机型 id -> 中文名（弹窗里原样显示 mig-15 这种内部 id，玩家看不懂）
function aircraftLabelOf(typeId) {
    if (!typeId) return ""
    const card = typeof aircraftCardOf === "function" ? aircraftCardOf(typeId) : null
    if (card && card.names) return card.names.zh || card.names.en || typeId
    return typeId
}

function renderScenarioDialog() {
    const body = document.getElementById("scenario_body")
    const hint = document.getElementById("scenario_hint")
    if (!body) return
    const config = (typeof view !== "undefined" && view && view.scenarioBrief) || null
    const name = (typeof view !== "undefined" && view && view.scenario) || ""
    if (hint) hint.textContent = name

    if (!config) {
        body.innerHTML = '<p class="chart_empty">当前是调试沙盒，没有剧本数据。</p>'
        return
    }

    const esc = escapeHtml
    const faction = side => (config.sides && config.sides[side] && config.sides[side].faction) || side
    // ★ 阵营要标出**红蓝**。
    //   config.roles 是 { player1: "Red", player2: "Blue" } 这种映射，
    //   而 2026-10-16 起按"美系=蓝 / 苏系=红"重排过一批剧本 ——
    //   不标红蓝的话，玩家看着「叙利亚军 vs 以色列军」根本不知道自己是哪一方 ✗
    const roleOf = side => (config.roles && config.roles[side]) || null
    const sideTag = side => {
        const role = roleOf(side)
        if (!role) return ""
        const zh = role === "Red" ? "红方" : role === "Blue" ? "蓝方" : role
        const cls = role === "Red" ? "sc_side_red" : "sc_side_blue"
        return '<span class="sc_side ' + cls + '">' + zh + "</span>"
    }
    let html = ""

        // config.number 对"练习用剧本"可能是 null（剧本1 朝鲜战争1950 就没有 number 字段）。
    // 以前只判 undefined，结果标题渲染成「剧本 null 朝鲜战争1950…」✗
    html += '<section class="chart_section"><h3>' + (config.number === undefined || config.number === null ? "" : "剧本 " + config.number + "　") + esc(config.name) + '</h3>' +
        '<div class="sc_meta">' +
        '<span>回合上限 <b>' + config.turnLimit + '</b></span>' +
        '<span>地图 <b>' + config.maps.map(m => m.id).join(" ") + '</b></span>' +
        '<span>边界 <b>' + ({ forbidden: "不能飞出", exit: "飞出即脱离", extend: "飞出补地图（规则 3.2）" }[config.boundaryRule] || config.boundaryRule) + '</b></span>' +
        '</div></section>'

    html += '<section class="chart_section"><h3>登场兵力与初设</h3><table class="chart_table sc_table">' +
        '<thead><tr><th>阵营</th><th>机型</th><th>数量</th><th>初始高度</th><th>初期配置</th></tr></thead><tbody>'
    for (const force of config.forces)
        html += '<tr><td>' + sideTag(force.side) + esc(faction(force.side)) + '</td>' +
            '<td>' + esc(aircraftLabelOf(force.aircraftType)) + '</td><td class="col_num">' + force.count + '</td>' +
            '<td>' + esc(altitudeText(force.altitude)) + '</td><td>' + esc(deployText(force.deployment)) + '</td></tr>'
    html += '</tbody></table></section>'

    // 离开地图：边界怎么处理 + 这个剧本专属的脱出条款。
    // ★ 文案由 modules/edge-brief.js 统一生成，和创建页的剧本简报是同一份 ——
    //   两边各写一遍必然会漂移。
    const edge = config.edgeBrief
    if (edge && edge.behaviorText) {
        html += '<section class="chart_section"><h3>离开地图</h3>' +
            '<p class="rf_note">' + (edge.behavior === "forbidden" ? "⚠ " : "") + esc(edge.behaviorText) + '</p>'
        if (edge.lines && edge.lines.length) {
            html += '<ul class="rf_list">'
            for (const line of edge.lines) html += '<li>' + esc(line) + '</li>'
            html += '</ul>'
        }
        html += '</section>'
    }

    // 胜利条件：整段话（剧本书原文）+ 计分表 + 引擎逐条判定
    html += '<section class="chart_section"><h3>胜利条件</h3>'
    if (config.victoryText)
        html += '<div class="chart_verdict sc_text">' + esc(config.victoryText) + '</div>'

    const sc = config.scoring
    if (sc && (sc.destroyed || sc.damaged))
        html += '<div class="sc_score"><span class="sc_score_h">计分</span>' +
            '<span class="sc_score_i">击落敌机 <b>' + sc.destroyed + '</b> 分</span>' +
            '<span class="sc_score_i">造成损伤 <b>' + sc.damaged + '</b> 分</span>' +
            '<span class="sc_score_i">得分多者获胜</span></div>'

    const conds = config.victoryConditions || []
    if (conds.length) {
        html += '<ul class="sc_conds">'
        for (const entry of conds)
            html += '<li><span class="sc_cond_who">' + esc(faction(entry.result)) + '获胜</span>' +
                '<span class="sc_cond_why">' + esc(victoryEntryText(entry, faction) || (entry.message || "")) + '</span></li>'
        html += '</ul>'
    }
    // 兜底：既没打赢也没打输时怎么办
    const fb = { score: "回合数用尽后比得分，得分多者获胜", draw: "回合数用尽后判平局" }[config.victoryFallback]
    if (fb) html += '<div class="sc_fallback">未达成以上条件时：' + esc(fb) + '。</div>'
    html += '</section>'

    if (config.specialRules)
        html += '<section class="chart_section"><h3>特殊规则</h3><div class="chart_usage sc_text">' + esc(config.specialRules) + '</div></section>'

    if (config.historical)
        html += '<section class="chart_section"><h3>历史状况</h3><div class="sc_text sc_history">' + esc(config.historical) + '</div></section>'

    body.innerHTML = html
}

function bindScenarioDialog() {
    const button = document.getElementById("scenario_button")
    const dialog = document.getElementById("scenario_dialog")
    const close = document.getElementById("scenario_close")
    if (!button || !dialog) return
    button.onclick = () => {
        const willShow = dialog.hidden
        if (willShow) renderScenarioDialog()
        dialog.hidden = !willShow
        button.classList.toggle("active", willShow)
    }
    if (close) close.onclick = () => { dialog.hidden = true; button.classList.remove("active") }
}

function on_init(scenario, options, static_view) {
    void scenario
    void options
    static_map_layout = (static_view && static_view.mapLayout) || null
    map_canvas = document.getElementById("map_canvas")
    status_line = document.getElementById("status")
    bindPanelButtons()
    bindZoomButton()
    bindCompass()
    bindChartsDialog()
    bindScenarioDialog()
    bindReferenceDialog()
    makeAllDialogsDraggable()
    bindThemeMenu()
    bindTrailMenuItem()
    bindAspectMenuItem()
    bindAspectButton()
    renderAltitudeStrip()
    renderMapLayout(static_map_layout)
}

function on_update() {
    if (typeof view === "undefined" || !view)
        return
    if (!status_line)
        status_line = document.getElementById("status")
    renderMapLayout(view.mapLayout || static_map_layout)
    renderUnitLayer()
    renderPanels()
    renderActions()
    renderAltitudeStrip()
    renderTurnInfo()
    renderTrailLayer()
    // ★ 这一行以前没有 ✗ —— renderHudLayer 只在初始化时调过一次，
    //   于是"当前机高亮圈 / 锁定标记 / 导引圈"画完就再也不更新：
    //   算子飞走了，高亮还留在起飞那一格 ✓（用户报的就是这个）
    renderHudLayer()
    // 方位铺满：移动中自动显示（齿轮可关），或手动点算子查看
    refreshAspectPaint()

    // 操作栏高度一变，main 的可用高度就变了，地图适配必须重算。
    //
    // 平台 update_map_fit() 用 e_scroll.offsetHeight 算 sy。模块首次渲染时
    // 操作栏还没出来，main 有 662px，sy = 662/833 = 0.795，fit=both 也会得到 0.795；
    // 等操作栏撑到 222px、main 只剩 392px 时，applyMapSize 因为"尺寸没变"早退，
    // 于是地图一直是 890x662 塞进 392px 的容器 —— **底部被裁，落在下面的算子看不见**。
    const barForFit = document.getElementById("action_bar")
    const barH = barForFit ? Math.round(barForFit.getBoundingClientRect().height) : 0
    const wrapForFit = document.getElementById("mapwrap")
    if (wrapForFit && wrapForFit.dataset.fit_bar_h !== String(barH)) {
        wrapForFit.dataset.fit_bar_h = String(barH)
        delete wrapForFit.dataset.fitted_size
        if (rendered_map_model) {
            applyMapSize(rendered_map_model)
            renderUnitLayer()
            renderTrailLayer()
            renderHudLayer()
        }
    }
    markHexTargets()
    markHeadingTargets()
    bindAspectPick()
    // 地图适配与高亮都就位之后再滚 —— 缩放变了，屏幕坐标才对得上。
    focusCurrentAircraft()

    if (status_line) {
        const turn = Number.isFinite(view.turn) ? view.turn : "-"
        const active = typeof view.active === "string" ? view.active : "None"
        const phase = phaseLabel(typeof view.phase === "string" ? view.phase : (view.state || "-"))
        const limit = Number.isFinite(view.turnLimit) ? "/" + view.turnLimit : ""
        const factions = view.factions ? Object.values(view.factions).join(" vs ") : ""
        const score = view.scores ? " · 比分 " + view.scores.player1 + ":" + view.scores.player2 : ""
        status_line.textContent = "回合 " + turn + limit + " · 阶段 " + phase + " · 当前 " + active +
            (factions ? " · " + factions : "") + score + (view.victory ? " · " + view.victory : "")
    }
}

// 战报。服务器把"一次移动"的汇总行以 [move] 开头，
// 前端渲染成分栏标题（借用平台 #chat_text .date 的分栏样式），
// 侧边栏因此按"某架飞机的第几次移动"自然分栏。
// ---------------------------------------------------------------------------
// 战报结构化
//
// 服务端的日志是一行行纯文本（game.log 是字符串数组，平台的 on_log 也只给字符串），
// 结构只能在这一层解析出来。解析不出来的行整行原样显示，绝不丢信息。
//
// 每行拆成三段：[分类标签] [主体] [关键值]，
// 并把骰子点数、格号、判定结果单独染色 —— 这三样是复盘时真正要看的。
// ---------------------------------------------------------------------------

// 分类标签。顺序有意义：一行可能同时匹配多条，取第一条命中的。
const LOG_KINDS = [
    { re: /^回合 \d+ 开始/,          tag: "回合",  cls: "k-turn" },
    { re: /^回合 \d+ 结束/,          tag: "回合",  cls: "k-turn" },
    { re: /^行动顺序/,               tag: "顺序",  cls: "k-order" },
    { re: /^\[move\]/,              tag: "移动",  cls: "k-move" },
    { re: /部署于/,                   tag: "部署",  cls: "k-deploy" },
    { re: /初始高度/,                 tag: "高度",  cls: "k-alt" },
    { re: /^\S+ #\d+ 选择 /,          tag: "状态",  cls: "k-state" },
    { re: /发射RH导弹/,               tag: "RH",   cls: "k-rh" },
    { re: /发射HS导弹/,               tag: "HS",   cls: "k-hs" },
    { re: /发动航炮攻击/,             tag: "航炮",  cls: "k-gun" },
    { re: /雷达锁定/,                 tag: "雷达",  cls: "k-radar" },
    { re: /判定：/,                   tag: "判定",  cls: "k-roll" },
    { re: /中止|解除/,                tag: "解除",  cls: "k-clear" },
    { re: /殷麦曼|分裂S|侧舵/,         tag: "机动",  cls: "k-special" },
    { re: /最终比分|获胜|平局/,        tag: "结算",  cls: "k-end" }
]

// 判定结果词。按长度倒序，否则「命中并击落」会先被「命中」吃掉。
const LOG_VERDICTS = [
    ["命中并击落目标", "r-kill"], ["命中并击落", "r-kill"], ["击落", "r-kill"],
    ["锁定成功", "r-ok"], ["锁定失败", "r-fail"],
    ["损伤", "r-damage"], ["无效", "r-miss"], ["自动解除", "r-miss"], ["命中", "r-kill"]
]

// 服务端日志里会混进来的内部标识符 —— 一律换成中文。
// 飞行状态走 flightStateLabel（和动作按钮同一套译名，不重复维护）。
const LOG_WORDS = [
    [/\bus_early\b/g, "美制早期型"], [/\bus_mature\b/g, "美制成熟型"],
    [/\bussr\b/g, "苏联产"], [/\bfrance\b/g, "法国产"],
    [/\brear_side\b/g, "后方侧面区域"], [/\bfront_side\b/g, "前方侧面区域"],
    [/\brear\b/g, "后方区域"], [/\bfront\b/g, "前方区域"],
    [/\bplayer_released\b/g, "主动解除"], [/\bnot_applicable\b/g, "不适用"],
    [/\bout_of_range\b/g, "超出射程"], [/\btarget_not_front\b/g, "目标不在前方"],
    [/\battacker_not_rear\b/g, "本机不在目标后方"], [/\baltitude\b/g, "高度差超限"],
    [/\bmissed\b/g, "未命中"], [/\bhit\b/g, "命中"]
]

// 骰子图。die_black_pips.svg 是横向 6 格的雪碧图，靠 background-position 选面。
// 单颗点数拿不到时只显示总和（旧格式的日志）。
function diceHtml(faces, total, count) {
    let out = '<span class="lg_roll" title="' + count + 'D6=' + total + '">'
    for (const face of faces) {
        if (face >= 1 && face <= 6) out += '<i class="die d' + face + '"></i>'
    }
    out += '<b class="lg_dice">' + total + '</b></span>'
    return out
}

// ---------------------------------------------------------------------------
// 指北针
//
// 规则书 2.0：「地图左上角有表示方位的『指北针』，表示机头方向时会使用指北针的数值。」
// 所以面板上的「航向 N」到底指哪边，玩家得有个对照物 —— 就是它。
//
// 数值方向由 map-geometry.paperHeadingToInternal 定死：
//   6=上(北)  1=右上  2=右下  3=下  4=左下  5=左上
// 剧本 6「朝向指北针的 3 方向（B 方向的垂直边缘）」印证了 3=下 ✓
//
// 固定悬浮在地图区右下角。侧栏在右边，所以 right 要按 main 的实际右边界算，
// 窗口尺寸和侧栏折叠都会改变它，所以定期重算。
// ---------------------------------------------------------------------------
const COMPASS_DIRS = [
    { n: 6, deg: -90, north: true },   // 上
    { n: 1, deg: -30 },                // 右上
    { n: 2, deg: 30 },                 // 右下
    { n: 3, deg: 90 },                 // 下
    { n: 4, deg: 150 },                // 左下
    { n: 5, deg: 210 }                 // 左上
]

function renderCompass() {
    const box = document.getElementById("compass")
    if (!box) return

    // ★ 不能借用官方那张 8 芒玫瑰。
    //
    // 它是 8 个芒、间隔 45°；而六角格的六个方向间隔 60°（-90/-30/30/90/150/210）。
    // 两套角度**只有正上、正下重合**，四个斜向全部错开 ——
    // 数字排在自己的 60° 位置上，芒却在 45° 上，看上去就是"指北针偏了" ✗
    // （之前那句注释写"正好都在它的芒上"，是错的。）
    //
    // 所以自己画一个六芒：芒就落在六个方向角上，和数字严丝合缝。
    // 线稿风格照着官方那张走（细描边、无填充），风格不会打架。
    const C = 58, CHIP = 56, ART = 88, NUM_R = 48

    const at = (deg, r) => {
        const rad = deg * Math.PI / 180
        return [C + Math.cos(rad) * r, C + Math.sin(rad) * r]
    }
    const f = n => n.toFixed(1)

    let svg = '<svg viewBox="0 0 116 116" role="img" aria-label="指北针">'
    svg += '<circle class="cp_chip" cx="' + C + '" cy="' + C + '" r="' + CHIP + '"/>'
    svg += '<image class="cp_art" href="images/compass-six.svg" xlink:href="images/compass-six.svg" x="' +
        f(C - ART / 2) + '" y="' + f(C - ART / 2) + '" width="' + ART + '" height="' + ART +
        '" preserveAspectRatio="xMidYMid meet"/>'
    svg += '<circle class="cp_ring" cx="' + C + '" cy="' + C + '" r="' + (NUM_R - 6) + '"/>'

    for (const d of COMPASS_DIRS) {
        const p = at(d.deg, NUM_R)
        svg += '<text class="cp_num' + (d.north ? " cp_north" : "") + '" x="' + f(p[0]) + '" y="' + f(p[1] + 5) + '">' +
            (d.north ? "北" : d.n) + '</text>'
    }

    svg += '</svg>'
    box.innerHTML = svg
}

function placeCompass() {
    const box = document.getElementById("compass")
    const main = document.querySelector("main")
    if (!box || !main) return
    const rect = main.getBoundingClientRect()
    // 右边界按 main 算（侧栏在右边）
    box.style.right = Math.max(12, Math.round(window.innerWidth - rect.right) + 16) + "px"

    // 下边界：动作条在地图**上方**浮着，而且高度随阶段变。
    // 只按 main 的底边算会把指北针压在操作条下面（实测被挡住），
    // 所以取「main 底边」和「动作条顶边」两个里更靠上的那个。
    const bar = document.getElementById("action_bar")
    let limit = rect.bottom
    if (bar && !bar.hidden) {
        const barRect = bar.getBoundingClientRect()
        if (barRect.height > 0 && barRect.top < limit) limit = barRect.top
    }
    box.style.bottom = Math.max(12, Math.round(window.innerHeight - limit) + 14) + "px"
}

function bindCompass() {
    renderCompass()
    placeCompass()
    window.addEventListener("resize", placeCompass)
    setInterval(placeCompass, 800)     // 侧栏折叠/展开也会改变 main 的右边界
}

function logHighlight(text) {
    let html = escapeHtml(text)

    // 飞行状态：日志里的「选择 rapid_climb_straight。」用的是内部 id
    html = html.replace(/(选择\s+)([a-z_]+)/g, (whole, head, id) => head + escapeHtml(flightStateLabel(id)))

    // 其余内部标识符
    for (const [re, word] of LOG_WORDS) html = html.replace(re, word)

    // 骰子：服务端现在写「2D6=3+4=7」这种带单颗点数的形式，
    // 换成真骰子图（和 Barbarossa / 流沙 用的是同一张 /images/die_black_pips.svg）。
    // 单颗就是 1D6=5。旧的「2D6=7」保留兜底。
    // ★ 必须是**一次**替换。拆成两条正则会互相吃：第一条生成的 HTML 里
    // title="2D6=7" 会被第二条再匹配一遍，把属性咬坏（实测过）。
    html = html.replace(/(\d)D6=(\d)\+(\d)=(\d+)|(\d)D6=(\d+)(?![+\d])/g,
        (whole, c1, a, b, t1, c2, t2) => c1
            ? diceHtml([Number(a), Number(b)], Number(t1), Number(c1))
            : diceHtml([Number(t2)], Number(t2), Number(c2)))

    // 判定结果：紧跟在骰子（含 /标准值N、/修正雷达值N 这类后缀）后面的那个词
    html = html.replace(/(<span class="lg_roll"[^>]*>.*?<\/span>(?:\/[^，。]*)?[，,]\s*)([^，。；;<]+)/g,
        (whole, head, verdict) => {
            const hit = LOG_VERDICTS.find(([word]) => verdict.indexOf(word) >= 0)
            return hit ? head + '<b class="lg_res ' + hit[1] + '">' + verdict + '</b>' : whole
        })

    // 格号：带图号的 A0118，以及 A0118→A0119 这种航迹
    html = html.replace(/\b([ABC])(\d{4})\b/g, '<i class="lg_hex">$1$2</i>')

    // 纯数值（距离 / 标准值 / 剩余弹数）加一点等宽强调
    html = html.replace(/(距离|标准值|修正雷达值|射程)(\d+)/g, '$1<b class="lg_num">$2</b>')

    return html
}

// ---------------------------------------------------------------------------
// 界面主题（深色 / 浅色）
//
// 平台的齿轮菜单是**公共元素**，模块不去改它，只往里面 append 一项 ——
// 跟平台自己的「观战发言：显示」是同一种写法。
// 选择存 localStorage，页面一加载就应用，避免先闪一下深色。
// ---------------------------------------------------------------------------
const THEME_KEY = "f16-rtt/theme"

function themeIsLight() {
    try { return localStorage.getItem(THEME_KEY) === "light" } catch (error) { return false }
}

function applyTheme() {
    const root = document.documentElement
    if (themeIsLight()) root.setAttribute("data-f16-theme", "light")
    else root.removeAttribute("data-f16-theme")
}

// 航迹开关。
//
// 原来是工具栏上的常驻按钮（借用平台的沙漏图标，语义也不对），
// 但「显不显示航迹」是**个人偏好**、不是每回合都要点的工具 ——
// 和界面主题同级别，所以挪进齿轮菜单，用法跟下面的主题项一模一样（记在 localStorage）。
const TRAIL_KEY = "f16-rtt/trails"
const ASPECT_AUTO_KEY = "f16-rtt/aspectAuto"

function trailsPreferred() {
    try { return localStorage.getItem(TRAIL_KEY) === "on" } catch (error) { return false }
}

// 移动中是否自动铺满方位区。默认开；齿轮菜单里可关。
// 注意和航迹的区别：航迹是纯显示偏好，这个是**信息密度**偏好 ——
// 铺满整张地图会盖住底图，有人喜欢看干净的地图，所以要能关。
function aspectAutoShow() {
    try { return localStorage.getItem(ASPECT_AUTO_KEY) !== "off" } catch (error) { return true }
}

function setAspectAuto(on) {
    try { localStorage.setItem(ASPECT_AUTO_KEY, on ? "on" : "off") } catch (error) { /* 忽略 */ }
    refreshAspectPaint()
    bindAspectMenuItem()
}

function applyTrails() {
    trails_visible = trailsPreferred()
    renderTrailLayer()
}

function bindTrailMenuItem() {
    const menu = document.querySelector("header details menu")
    if (!menu || menu.querySelector(".f16_trail_item"))
        return
    const item = document.createElement("li")
    item.className = "f16_trail_item"
    const sync = () => { item.textContent = "移动航迹：" + (trails_visible ? "显示" : "隐藏") }
    sync()
    item.onclick = (evt) => {
        evt.stopPropagation()
        try { localStorage.setItem(TRAIL_KEY, trails_visible ? "off" : "on") } catch (error) { /* 忽略 */ }
        applyTrails()
        sync()
    }
    const anchor = [...menu.children].find(li => /界面主题/.test(li.textContent || ""))
    if (anchor) menu.insertBefore(item, anchor.nextSibling)
    else menu.appendChild(item)
    // 别的入口改了 trails_visible 也要跟着刷新文案
    item.refresh = sync
}

// 齿轮里的开关：移动时是否自动铺满方位区
function bindAspectMenuItem() {
    const menu = document.querySelector("header details menu")
    if (!menu) return
    let item = menu.querySelector(".f16_aspect_item")
    if (!item) {
        item = document.createElement("li")
        item.className = "f16_aspect_item"
        item.onclick = (evt) => {
            evt.stopPropagation()
            setAspectAuto(!aspectAutoShow())
        }
        const anchor = [...menu.children].find(li => /移动航迹/.test(li.textContent || ""))
        if (anchor) menu.insertBefore(item, anchor.nextSibling)
        else menu.appendChild(item)
    }
    item.textContent = "移动时显示方位区：" + (aspectAutoShow() ? "显示" : "隐藏")
}

// 工具栏按钮：点它进入"查看方位"模式，然后点地图上的算子就铺那一架的方位。
// 和"移动时自动显示"是两回事 —— 这个随时可用、看谁点谁、且要再点一次才退出。
//
// ★ 绑定必须在**两处**都做：on_update 之后（算子层每次重建，onclick 全丢），
//   以及按钮按下的那一刻。只在 on_update 里绑的话，玩家按了按钮到下一次
//   服务器推送之间，算子上根本没有 onclick —— 这就是"选了按钮也点不了"。
function unbindAspectPick(svg) {
    svg.classList.remove("hex_aspect_pick")
    for (const el of svg.querySelectorAll("g.unit")) {
        if (el.dataset && el.dataset.azpick === "1") {
            el.onclick = null
            delete el.dataset.azpick
        }
    }
}

function bindAspectPick() {
    if (typeof F16MapUnits === "undefined" || !rendered_map_model) return
    let svg = map_canvas
    if (svg && svg.tagName && svg.tagName.toLowerCase() !== "svg")
        svg = svg.querySelector("svg")
    if (!svg) return
    if (aspectInspectId === null) { unbindAspectPick(svg); return }
    // 十字光标走 CSS（#hex_map.hex_aspect_pick g.unit），
    // 免得算子层重建之后内联样式还在、类名却丢了。
    svg.classList.add("hex_aspect_pick")
    for (const el of svg.querySelectorAll("g.unit")) {
        // 用 data-unit（真实单位 id）而不是下标 ——
        // 已坠毁 / 已飞出的算子不渲染，下标会错位，点到的是**别的**飞机。
        const id = Number(el.getAttribute("data-unit"))
        if (!Number.isInteger(id)) continue
        el.dataset.azpick = "1"
        el.onclick = (evt) => {
            if (evt) { evt.stopPropagation(); evt.preventDefault() }
            const list = Array.isArray(view.aircraft) ? view.aircraft : []
            const unit = list.find(a => a.id === id)
            if (!unit || !unit.position) return
            aspectInspectId = id
            refreshAspectPaint()
            const btn = document.getElementById("aspect_button")
            if (btn && btn.refresh) btn.refresh()
        }
    }
}

function bindAspectButton() {
    const button = document.getElementById("aspect_button")
    if (!button) return
    const sync = () => {
        const on = aspectInspectId !== null
        button.classList.toggle("active", on)
        button.title = on
            ? "查看方位：已选中一架，点地图上别的算子换人；再点本按钮退出"
            : "查看方位：点本按钮，再点地图上任一算子，铺出它的前方/侧面/后方区域"
    }
    button.onclick = () => {
        if (aspectInspectId !== null) {
            aspectInspectId = null
            refreshAspectPaint()
            bindAspectPick()          // 立刻解绑，别再截走地图点击
            sync()
            return
        }
        // 进入待选状态：先铺当前操作的飞机，玩家再点谁就换谁
        const cur = paintedUnit()
        aspectInspectId = cur ? cur.id : -1
        refreshAspectPaint()
        bindAspectPick()              // ★ 关键：命中这一行，算子才会响应点击
        sync()
    }
    button.refresh = sync
    sync()
}

function bindThemeMenu() {
    const menu = document.querySelector("header details menu")
    if (!menu || menu.querySelector(".f16_theme_item"))
        return
    const item = document.createElement("li")
    item.className = "f16_theme_item"
    const sync = () => { item.textContent = "界面主题：" + (themeIsLight() ? "浅色" : "深色") }
    sync()
    item.onclick = (evt) => {
        evt.stopPropagation()
        try { localStorage.setItem(THEME_KEY, themeIsLight() ? "dark" : "light") } catch (error) { /* 忽略 */ }
        applyTheme()
        sync()
        const trailItem = document.querySelector(".f16_trail_item")
        if (trailItem && trailItem.refresh) trailItem.refresh()
    }
    // 插在「笔记」前面，和平台自己的对局项挨着，不要沉到最底下
    const anchor = [...menu.children].find(li => /笔记|观战发言/.test(li.textContent || ""))
    if (anchor) menu.insertBefore(item, anchor)
    else menu.appendChild(item)
}

applyTheme()
applyTrails()

function on_log(text, i) {
    void i
    const raw = String(text)
    const row = document.createElement("div")

    const kind = LOG_KINDS.find(k => k.re.test(raw))
    const body = raw.startsWith("[move]") ? raw.slice(6) : raw

    row.className = "log_row" + (kind ? " " + kind.cls : "")
    if (raw.startsWith("[move]")) row.classList.add("log_move")
    if (kind) {
        const tag = document.createElement("span")
        tag.className = "lg_tag"
        tag.textContent = kind.tag
        row.appendChild(tag)
    }
    const main = document.createElement("span")
    main.className = "lg_body"
    main.innerHTML = logHighlight(body)
    row.appendChild(main)
    return row
}

function on_prompt(text) {
    return String(text)
}

function on_reply(q, params) {
    void q
    void params
}
