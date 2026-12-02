"use strict"

// 算子（飞机单位）图层。
//
// 与 map-renderer.js 分工：渲染器画六角格网，本模块只负责把飞机算子叠上去。
// 算子 = 底板（阵营色）+ 机体剪影（按朝向旋转）+ 编号徽章 + 高度 + 机型名。
// 机体剪影用 {id}_mono.png（纯黑带 alpha），通过 SVG feFlood + feComposite
// 染色成阵营色 —— 一张图即可出蓝红两方，不必生成两套美术。
//
// 注意：本文件与 map-geometry.js / map-renderer.js 都是**普通脚本**，
// 共享同一个全局词法作用域。顶层标识符一律加 unit 前缀，避免 const 重名
// 导致整个脚本在解析阶段就被丢弃（用 tools/check_script_collisions.js 检查）。

const unitGeometry = typeof require === "function"
    ? require("./map-geometry.js")
    : globalThis.F16MapGeometry
const mapRenderer = typeof require === "function"
    ? require("./map-renderer.js")
    : globalThis.F16MapRenderer

if (!unitGeometry)
    throw new Error("F16MapGeometry must be loaded before map-units.js")
if (!mapRenderer)
    throw new Error("F16MapRenderer must be loaded before map-units.js")

const UNIT_SVG_NS = "http://www.w3.org/2000/svg"
const UNIT_XLINK_NS = "http://www.w3.org/1999/xlink"

const UNIT_BOX = 40          // 算子外框边长（六角格宽 48、高 41.57，内接留边）
const UNIT_ART = 33          // 机体图占位（底部要留出机型名色带）
const UNIT_BADGE_R = 6.5     // 编号徽章半径
const UNIT_ART_BASE = "images/units/"

const SIDE_COLORS = { Blue: "#2f6fb5", Red: "#c0392b" }
const SIDE_COLORS_DARK = { Blue: "#1d4e80", Red: "#8e2b20" }

function unitSvgElement(name, attributes = {}) {
    const element = document.createElementNS(UNIT_SVG_NS, name)
    for (const [key, value] of Object.entries(attributes)) {
        if (value === null || value === undefined)
            continue
        element.setAttribute(key, String(value))
    }
    return element
}

// 内部朝向 0-5：0 = 正上，顺时针每级 60°。
// 对应六角格邻居方向（平顶格）：0 上、1 右上、2 右下、3 下、4 左下、5 左上。
function headingDegrees(heading) {
    if (!Number.isInteger(heading) || heading < 0 || heading > 5)
        return 0
    return heading * 60
}

// 逻辑轴向坐标 -> 该格中心的像素坐标
function unitCenter(model, position) {
    const paper = unitGeometry.logicalToPaperHex(position)
    const point = mapRenderer.paperHexToPixel(paper.mapIndex, paper.code, {
        hexSize: model.hexSize,
        padding: model.padding
    })
    return { x: point.x, y: point.y, paper }
}

// 算子上显示的机型短名。
//
// 为什么不用 names.en 自动截取：names.en 里 "Mirage 5" 和 "Mirage F1"
// 按空格截断后都是 "Mirage"，两种机型在算子上就分不出来了。
// 27 型是固定集合，显式列表最可靠，长度也都控制在 8 字符内（40px 算子上
// 6px 等宽字，8 字符约 29px，放得下）。
const TYPE_LABELS = {
    "mig-29": "MiG-29", "j-7": "J-7", "kfir": "Kfir", "f-86": "F-86",
    "f-105": "F-105", "f-4": "F-4", "f-14": "F-14", "f-15": "F-15",
    "f-16": "F-16", "mig-15": "MiG-15", "mig-21": "MiG-21", "mig-19": "MiG-19",
    "mig-23": "MiG-23", "harrier": "Harrier", "f-5": "F-5",
    "mirage-5": "Mirage5", "a-4": "A-4", "mirage-f1": "MirageF1",
    "su-27": "Su-27", "gnat": "Gnat", "j-8ii": "J-8II", "ep-3c": "EP-3C",
    "f-ck-1": "F-CK-1", "su-22": "Su-22", "mig-25": "MiG-25",
    "mig-17": "MiG-17", "f-104": "F-104"
}

function shortTypeName(unit) {
    const id = unit.aircraftTypeId
    if (id && TYPE_LABELS[id])
        return TYPE_LABELS[id]
    // 兜底：用英文名，去掉空格与变体后缀
    const names = unit.names || unit.name || {}
    let text = names.en || id || "?"
    text = String(text).split(/[\s/]/)[0]
    if (text.length > 8)
        text = text.slice(0, 8)
    return text
}

function sideColor(owner) {
    return SIDE_COLORS[owner] || "#4a5568"
}

function sideColorDark(owner) {
    return SIDE_COLORS_DARK[owner] || "#2d3748"
}

// 染色滤镜：用 flood 色替换 SourceAlpha 覆盖的区域
function ensureUnitDefs(svg) {
    let defs = svg.querySelector("defs.unit-defs")
    if (defs)
        return defs
    defs = unitSvgElement("defs", { class: "unit-defs" })
    for (const [side, color] of Object.entries(SIDE_COLORS)) {
        const filter = unitSvgElement("filter", {
            id: "unit-tint-" + side,
            x: "-10%", y: "-10%", width: "120%", height: "120%",
            colorInterpolationFilters: "sRGB"
        })
        filter.appendChild(unitSvgElement("feFlood", { "flood-color": color, result: "flood" }))
        filter.appendChild(unitSvgElement("feComposite", {
            in: "flood", in2: "SourceAlpha", operator: "in"
        }))
        defs.appendChild(filter)
    }
    svg.appendChild(defs)
    return defs
}

function setImageHref(element, href) {
    element.setAttributeNS(UNIT_XLINK_NS, "xlink:href", href)
    element.setAttribute("href", href)
}

// 同一格内多个单位时的偏移量。
// 规则允许同格堆叠（规则 10.2-1：无论目标格内已有多少飞机单位，新单位均可进入），
// 但算子直接叠在同一个中心会完全互相遮住，所以按堆叠序号错开一点。
const STACK_OFFSETS = {
    1: [[0, 0]],
    2: [[-8, 0], [8, 0]],
    3: [[-9, -5], [9, -5], [0, 10]],
    4: [[-9, -9], [9, -9], [-9, 9], [9, 9]],
    5: [[0, -11], [10.5, -3.5], [6.5, 9.5], [-6.5, 9.5], [-10.5, -3.5]],
    6: [[0, -11], [9.5, -5.5], [9.5, 5.5], [0, 11], [-9.5, 5.5], [-9.5, -5.5]]
}

function stackOffset(index, total) {
    if (total <= 1)
        return [0, 0]
    const table = STACK_OFFSETS[total]
    if (table)
        return table[index % table.length]
    // 更多单位：均匀铺在圆周上
    const angle = (index / total) * Math.PI * 2 - Math.PI / 2
    const radius = Math.min(11, 5 + total * 0.9)
    return [Math.cos(angle) * radius, Math.sin(angle) * radius]
}

// 按 地图+格号 分组，给每个单位算堆叠序号。
// 注意要用"图序号 + 格号"做键：A 图 0118 和 C 图 0118 是两格，不该算堆叠。
function assignStackSlots(units) {
    const groups = new Map()
    for (const unit of units) {
        if (!unit || !unit.position || unit.exited || unit.crashed)
            continue
        let key
        try {
            const paper = unitGeometry.logicalToPaperHex(unit.position)
            key = paper.mapIndex + ":" + paper.code
        } catch (error) {
            continue
        }
        if (!groups.has(key))
            groups.set(key, [])
        groups.get(key).push(unit)
    }
    const slots = new Map()
    for (const list of groups.values()) {
        list.forEach((unit, index) => {
            slots.set(unit, { index, total: list.length })
        })
    }
    return slots
}

// 单个算子
function buildUnit(unit, model, options) {
    const center = unitCenter(model, unit.position)
    const owner = unit.owner
    const color = sideColor(owner)
    const dark = sideColorDark(owner)
    const artBase = options.artBase || UNIT_ART_BASE
    const artMode = options.artMode || "mono"
    const damaged = unit.damageState === "damaged" || unit.status === "damaged"
    const selected = options.selectedId === unit.id
    const spent = options.spentIds && options.spentIds.indexOf(unit.id) >= 0

    const slot = options.slot || { index: 0, total: 1 }
    const offset = stackOffset(slot.index, slot.total)

    const group = unitSvgElement("g", {
        class: "unit" +
            (slot.total > 1 ? " stacked" : "") +
            " side-" + String(owner).toLowerCase() +
            (damaged ? " damaged" : "") +
            (selected ? " selected" : "") +
            (spent ? " spent" : ""),
        "data-unit": unit.id,
        "data-aircraft": unit.aircraftTypeId,
        "data-owner": owner,
        "data-hex": center.paper.code,
        "data-map": model.mapIds[center.paper.mapIndex] || "",
        transform: "translate(" + (center.x + offset[0]).toFixed(3) + "," + (center.y + offset[1]).toFixed(3) + ")" +
            (slot.total > 1 ? " scale(0.86)" : "")
    })

    // L0 底板
    group.appendChild(unitSvgElement("rect", {
        class: "unit-base",
        x: -UNIT_BOX / 2, y: -UNIT_BOX / 2,
        width: UNIT_BOX, height: UNIT_BOX, rx: 5, ry: 5,
        fill: color, "fill-opacity": 0.20,
        stroke: color, "stroke-width": 2
    }))

    // L1 机体剪影（按朝向旋转，底板与编号不转）
    const artFile = artMode === "color"
        ? unit.aircraftTypeId + ".png"
        : unit.aircraftTypeId + "_mono.png"
    const art = unitSvgElement("image", {
        class: "unit-art",
        x: -UNIT_ART / 2, y: -UNIT_ART / 2 - 3,
        width: UNIT_ART, height: UNIT_ART,
        preserveAspectRatio: "xMidYMid meet",
        transform: "rotate(" + headingDegrees(unit.heading) + ")",
        filter: artMode === "color" ? null : "url(#unit-tint-" + owner + ")"
    })
    setImageHref(art, artBase + artFile)
    group.appendChild(art)

    // L2 编号徽章（左上）
    group.appendChild(unitSvgElement("circle", {
        class: "unit-badge", cx: -13, cy: -13, r: UNIT_BADGE_R, fill: dark
    }))
    const numberText = unitSvgElement("text", { class: "unit-number", x: -13, y: -13 })
    numberText.textContent = String(unit.id + 1)
    group.appendChild(numberText)

    // L3 高度（右上）
    const altText = unitSvgElement("text", { class: "unit-altitude", x: 13.5, y: -9.5 })
    altText.textContent = (unit.altitude === null || unit.altitude === undefined) ? "-" : String(unit.altitude)
    group.appendChild(altText)

    // L4 机型名（底部色带）。只有剪影不足以辨认型号，
    // 加上短名后不用看面板也能知道是哪一型。
    // 色带是必需的：直接写在机体上会被机翼/尾翼压住，读不出来。
    group.appendChild(unitSvgElement("rect", {
        class: "unit-type-bar",
        x: -18, y: 12.5, width: 36, height: 7.5, rx: 2,
        fill: dark, "fill-opacity": 0.92
    }))
    const typeText = unitSvgElement("text", { class: "unit-type", x: 0, y: 16.3 })
    typeText.textContent = shortTypeName(unit)
    group.appendChild(typeText)

    // L5 战损角标
    if (damaged) {
        group.appendChild(unitSvgElement("path", {
            class: "unit-damage",
            d: "M 20 -6 L 20 20 L -6 20 Z",
            fill: "#c0392b", "fill-opacity": 0.55
        }))
    }

    return group
}

// 渲染整层。units 来自 view.aircraft。
function renderUnits(units, model, target, options = {}) {
    if (typeof document === "undefined")
        throw new Error("renderUnits requires a browser DOM")
    let svg = typeof target === "string" ? document.querySelector(target) : target
    // 允许传 #map_canvas 这类容器：自动往下找真正的 <svg>。
    // 直接把 <g> 塞进 HTML div 不会报错，但什么也不显示。
    if (svg && svg.tagName && svg.tagName.toLowerCase() !== "svg")
        svg = svg.querySelector("svg")
    if (!svg)
        throw new Error("unit render target was not found")
    if (!model || !Array.isArray(model.mapIds))
        throw new TypeError("renderUnits requires the map model from renderMap")

    ensureUnitDefs(svg)

    let layer = svg.querySelector("g.unit-layer")
    if (!layer) {
        layer = unitSvgElement("g", { class: "unit-layer" })
        svg.appendChild(layer)
    }
    layer.replaceChildren()

    const list = Array.isArray(units) ? units : []
    const slots = assignStackSlots(list)
    let drawn = 0
    let stacked = 0
    for (const unit of list) {
        if (!unit || !unit.position)
            continue                      // 未部署
        if (unit.exited || unit.crashed)
            continue                      // 已飞出 / 已坠毁
        const slot = slots.get(unit) || { index: 0, total: 1 }
        if (slot.total > 1)
            stacked++
        try {
            layer.appendChild(buildUnit(unit, model, Object.assign({}, options, { slot })))
            drawn++
        } catch (error) {
            // 坐标越界等：跳过该单位，不影响其余算子
            if (typeof console !== "undefined")
                console.warn("unit " + unit.id + " skipped: " + (error && error.message))
        }
    }
    layer.setAttribute("data-count", String(drawn))
    layer.setAttribute("data-stacked", String(stacked))
    return { drawn, stacked, layer }
}

const unitsApi = {
    renderUnits,
    unitCenter,
    headingDegrees,
    shortTypeName,
    TYPE_LABELS,
    SIDE_COLORS,
    UNIT_BOX,
    UNIT_ART
}

if (typeof module !== "undefined" && module.exports)
    module.exports = unitsApi
if (typeof globalThis !== "undefined")
    globalThis.F16MapUnits = unitsApi
