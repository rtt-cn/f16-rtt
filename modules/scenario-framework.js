"use strict"

const geometry = require("./map-geometry.js")
const data = require("../data.js")

function clone(value) { return JSON.parse(JSON.stringify(value)) }
function sideRole(config, side) {
    if (!config?.roles || !config.roles[side]) throw new RangeError("Unknown scenario side: " + side)
    return config.roles[side]
}
// 剧本的初期配置约束。
//
// 书里每个剧本的「初期配置」写法差别很大：
//   「全机在第 1 回合从地图 A 的任意边缘进入」
//   「全机放置于地图 A 边缘 3 格以内。机头方向必须朝向地图指北针的 3 方向」
//   「全机从地图 A 的左侧（格子 00XX 列）开始 5 格以内配置」
//   「格子列 00XX~15XX 的任意格配置」
//   「2 机放置在地图 A 中心同一格（大致）上」
//   「必须距离 F-86 5 格以上」
// 所以约束是**一组可组合的条件**，而不是一个 zone 枚举。
// 下面这些都返回「候选格号的集合」，逐条求交。

// zone 参数保留（"anywhere" / "edge"），老调用方还在用。
// 新增的组合约束走 buildDeploymentPredicates，这里是它的基础集合。
function allPaperHexes(zone = "anywhere") {
    const result = []
    for (let column = 1; column <= data.map_spec.columns; column++) {
        for (let row = 1; row <= data.map_spec.rows_per_map; row++) {
            if (zone === "edge" && column !== 1 && column !== data.map_spec.columns && row !== 1 && row !== data.map_spec.rows_per_map) continue
            result.push(geometry.formatPaperHex(column, row))
        }
    }
    return result
}

function parseHex(code) {
    const column = Number(code.slice(0, 2))
    const row = Number(code.slice(2, 4))
    return { column, row }
}

// 「任意边缘进入」：四条边上的完全格。半格不算 —— 那是图外。
function isEdgeHex(code) {
    const { column, row } = parseHex(code)
    return column === 1 || column === data.map_spec.columns || row === 1 || row === data.map_spec.rows_per_map
}

function buildDeploymentPredicates(rule, unit, game) {
    const checks = []
    const zone = rule.zone || "anywhere"

    // zone: anywhere / edge / edge:left / edge:right / edge:top / edge:bottom
    // 「左侧（格子 00XX 列）」= 列 1；「右侧」= 最后一列。
    if (zone.startsWith("edge:")) {
        const side = zone.slice(5)
        checks.push(code => isEdgeHex(code))
        if (side === "left") checks.push(code => parseHex(code).column === 1)
        else if (side === "right") checks.push(code => parseHex(code).column === data.map_spec.columns)
        else if (side === "top") checks.push(code => parseHex(code).row === 1)
        else if (side === "bottom") checks.push(code => parseHex(code).row === data.map_spec.rows_per_map)
        if (side !== "left" && side !== "right" && side !== "top" && side !== "bottom")
            throw new RangeError("Unknown deployment edge: " + side)
    } else if (zone !== "anywhere" && zone !== "edge") {
        throw new RangeError("Unknown deployment zone: " + zone)
    }

    // 「放置于地图A边缘3格以内」：离最近的地图边不超过 N 格。
    // 注意这和 zone:"edge" 不同 —— 后者只在边缘那一圈完全格上，
    // 而「边缘3格以内」是沿着四条边的一整条带。
    if (Number.isInteger(rule.edgeWithin)) {
        checks.push(code => {
            const { column, row } = parseHex(code)
            const distance = Math.min(column - 1, data.map_spec.columns - column, row - 1, data.map_spec.rows_per_map - row)
            return distance <= rule.edgeWithin
        })
    }

    // 「格子列 00XX~15XX」这类列范围。用的是纸面列号（1 起）。
    if (Number.isInteger(rule.columnMin)) checks.push(code => parseHex(code).column >= rule.columnMin)
    if (Number.isInteger(rule.columnMax)) checks.push(code => parseHex(code).column <= rule.columnMax)
    if (Number.isInteger(rule.columnFromLeftWithin))
        checks.push(code => parseHex(code).column <= rule.columnFromLeftWithin)
    if (Number.isInteger(rule.columnFromRightWithin))
        checks.push(code => parseHex(code).column >= data.map_spec.columns - rule.columnFromRightWithin + 1)

    // 「地图 A 的中心位置」「边缘 3 格以内」这类以某点为圆心的范围。
    if (Number.isInteger(rule.centerWithin)) {
        const centerColumn = (data.map_spec.columns + 1) / 2
        const centerRow = (data.map_spec.rows_per_map + 1) / 2
        checks.push(code => {
            const { column, row } = parseHex(code)
            return geometry.hexDistance(geometry.paperHexToLogical(rule.mapIndex || 0, geometry.formatPaperHex(Math.round(centerColumn), Math.round(centerRow))),
                geometry.paperHexToLogical(rule.mapIndex || 0, code)) <= rule.centerWithin
        })
    }

    return checks
}

function deploymentHexes(game, unit) {
    const rule = unit.deploymentRule || { mapIndex: 0, zone: "anywhere" }
    if (!Number.isInteger(rule.mapIndex) || rule.mapIndex < 0 || rule.mapIndex >= game.mapCount)
        throw new RangeError("Deployment mapIndex is outside the scenario maps")

    // "edge" 走 allPaperHexes 的快路径；"edge:left" 这类细分再叠谓词。
    const base = rule.zone === "edge" ? "edge" : "anywhere"
    const checks = buildDeploymentPredicates(rule, unit, game)

    return allPaperHexes(base).filter(code => {
        if (!checks.every(check => check(code))) return false

        const position = geometry.paperHexToLogical(rule.mapIndex, code)

        // 同格只能有一架
        if (game.aircraft.some(other => other.deployed && other.position && geometry.hexDistance(position, other.position) === 0)) return false

        // 「必须距离 XX 5 格以上」
        if (Number.isInteger(rule.minimumEnemyDistance)) {
            const enemies = game.aircraft.filter(other => other.owner !== unit.owner && other.deployed && other.position)
            if (!enemies.every(enemy => geometry.hexDistance(position, enemy.position) >= rule.minimumEnemyDistance)) return false
        }

        // 「与相邻飞机必须相距 3 格以内」「2 机同格」「2 机同向 3 格以内」
        // 软约束：第一架没有友机可参照，就直接通过。
        if (Number.isInteger(rule.friendlyWithin)) {
            const friends = game.aircraft.filter(other => other !== unit && other.owner === unit.owner && other.deployed && other.position)
            if (friends.length && !friends.every(friend => geometry.hexDistance(position, friend.position) <= rule.friendlyWithin)) return false
        }

        return true
    })
}

function rollTotal(spec, random) {
    if (!spec || !["shared_roll", "per_unit_roll"].includes(spec.mode)) throw new TypeError("Unknown altitude mode")
    if (!Number.isInteger(spec.dice) || spec.dice < 1 || !Number.isInteger(spec.sides) || spec.sides < 2 || !Number.isInteger(spec.modifier))
        throw new TypeError("Invalid altitude roll")
    let total = spec.modifier
    for (let i = 0; i < spec.dice; i++) total += random(spec.sides) + 1
    return total
}
function altitudeChoices(spec) {
    if (!Number.isInteger(spec.min) || !Number.isInteger(spec.max) || spec.min > spec.max) throw new TypeError("Invalid altitude choice range")
    return Array.from({ length: spec.max - spec.min + 1 }, (_, index) => spec.min + index)
}
const altitudeBounds = require("../data.js").altitude

// 高度模式里有两类要**参照别的阵营的结果**：
//   剧本 8  「在先初设的印度方飞机单位的高度上下 10 高度层内登场」
//   剧本 11 F-104「掷 3 个骰子取最大值，但比解放军基准高度高的话变成与基准相同」
// 所以分两遍：先算出各方的「基准高度」，再逐机分配 —— 否则引用方排在前面时会读不到。
//
// 基准高度 baseBySide[side] 的约定：该方**全机同高**时记那个值；
// 每机各掷（per_unit_roll）或逐机自选时没有单一基准，记 null。
const ALTI_MODE_NO_REF = ["shared_roll", "per_unit_roll", "choice", "fixed", "base_spread", "capped_roll"]

function clampAltitude(value) {
    return Number.isInteger(value) ? Math.min(Math.max(altitudeBounds.min, value), altitudeBounds.max) : value
}

// 只管掷骰。rollTotal 会校验 mode，新模式的 spec 不该走它。
function rollDice(spec, random) {
    let total = spec.modifier || 0
    for (let i = 0; i < (spec.dice || 0); i++) total += random(spec.sides) + 1
    return total
}

function diceMax(spec, random) {
    let best = 0
    for (let i = 0; i < spec.dice; i++) best = Math.max(best, random(spec.sides) + 1)
    return best + (spec.modifier || 0)
}

function resolveAltitudes(config, random) {
    const baseBySide = {}
    const resolved = new Map()

    function resolveOne(force, round, previousBase) {
        if (force.altitude.mode === "same_as_previous") {
            if (!Number.isInteger(previousBase)) return null
            return { base: previousBase }
        }
        const spec = force.altitude
        if (spec.mode === "shared_roll") return { base: rollTotal(spec, random) }
        if (spec.mode === "fixed") return { base: spec.level }
        // 「2D6+3 为基准高度（最小 5 最大 15）。各机高度在基准 ±1 以内。」
        if (spec.mode === "base_spread") {
            const base = clampAltitude(Math.min(Math.max(rollDice(spec, random), spec.min), spec.max))
            const spread = Number.isInteger(spec.spread) ? spec.spread : 0
            const list = []
            for (let offset = -spread; offset <= spread; offset++) {
                const value = clampAltitude(base + offset)
                if (!list.includes(value)) list.push(value)
            }
            return { base, choices: list.sort((a, b) => a - b) }
        }
        // 「掷 3 个骰子，最大的点数为初始高度层。但是比…基准高度高的话，变成与基准高度相同。」
        if (spec.mode === "capped_roll") {
            let value = spec.take === "max" ? diceMax(spec, random) : rollTotal(spec, random)
            if (spec.capBySide) {
                if (round === 1 || !Number.isInteger(baseBySide[spec.capBySide])) return null   // 等第二轮
                value = Math.min(value, baseBySide[spec.capBySide])
            }
            if (Number.isInteger(spec.min)) value = Math.max(value, spec.min)
            if (Number.isInteger(spec.max)) value = Math.min(value, spec.max)
            return { base: clampAltitude(value) }
        }
        if (spec.mode === "choice") {
            if (spec.relativeTo) {
                if (round === 1 || !Number.isInteger(baseBySide[spec.relativeTo])) return null
                const ref = baseBySide[spec.relativeTo]
                const spread = Number.isInteger(spec.spread) ? spec.spread : 0
                const list = []
                for (let value = ref - spread; value <= ref + spread; value++) {
                    const clamped = clampAltitude(value)
                    if (!list.includes(clamped)) list.push(clamped)
                }
                return { base: null, choices: list.sort((a, b) => a - b) }
            }
            return { base: null, choices: altitudeChoices(spec) }
        }
        // 「全机在同一高度」但拆成了几条 force（比如「2 架里只有 1 架挂弹」把一对拆成 1+1）。
        // 后一条跟随**紧邻的上一条**，而不是「同一方上一个基准」——
        // 剧本 10 里初设一对和增援一对各自掷各自的骰子，用同方基准会串味。
        if (spec.mode === "same_as_previous") {
            if (round === 1 || !Number.isInteger(baseBySide.__previous)) return null
            return { base: baseBySide.__previous }
        }
        if (spec.mode === "per_unit_roll") return { base: null }
        throw new TypeError("Unknown altitude mode: " + spec.mode)
    }

    // 两轮：第一轮算不依赖别人的，第二轮算要引用的
    for (const round of [1, 2]) {
        config.forces.forEach((force, index) => {
            if (resolved.has(index)) return
            // 「上一条的基准」= 自己前面最近一条已经有基准的 force
            let previousBase = null
            for (let k = index - 1; k >= 0; k--) {
                const prev = resolved.get(k)
                if (prev && Number.isInteger(prev.base)) { previousBase = prev.base; break }
            }
            const result = resolveOne(force, round, previousBase)
            if (result === null) return
            resolved.set(index, result)
            if (Number.isInteger(result.base)) baseBySide[force.side] = result.base
        })
    }
    return { resolved, baseBySide }
}

function buildRoster(config, random, makeUnit) {
    if (!config || !Array.isArray(config.forces) || !config.forces.length) throw new TypeError("Scenario forces are required")
    const units = [], altitudeLog = []
    let nextId = 0
    const { resolved } = resolveAltitudes(config, random)
    for (let forceIndex = 0; forceIndex < config.forces.length; forceIndex++) {
        const force = config.forces[forceIndex]
        const owner = sideRole(config, force.side)
        if (!Number.isInteger(force.count) || force.count < 1) throw new TypeError("Force count must be positive")
        const plan = resolved.get(forceIndex)
        if (!plan) throw new TypeError("Altitude could not be resolved for force " + forceIndex)
        const choices = plan.choices || null
        // base_spread 是「基准 ±1 各机自选」-> 走 choices；
        // 其余有基准的模式（含 capped_roll「全机同高」）直接取那个值。
        const shared = Number.isInteger(plan.base) && force.altitude.mode !== "base_spread" ? plan.base : null
        const fixed = force.altitude.mode === "fixed" ? plan.base : null
        if (fixed !== null && (fixed < altitudeBounds.min || fixed > altitudeBounds.max))
            console.warn("Scenario altitude " + fixed + " 超出高度表 " + altitudeBounds.min + "~" + altitudeBounds.max + "，已夹取")
        for (let index = 0; index < force.count; index++) {
            let altitude = fixed !== null ? fixed
                : choices ? choices[0]
                : shared === null ? rollDice(force.altitude, random) : shared
            if (Number.isInteger(altitude)) altitude = clampAltitude(altitude)
            const unit = makeUnit(nextId++, owner, force.aircraftType, "0101", altitude, 0)
            unit.position = null; unit.heading = null; unit.deployed = false
            unit.scenarioSide = force.side; unit.forceIndex = index
            // 同编队强制同高用：一个 force 一个 key
            unit.forceKey = owner + "/" + force.aircraftType + "/" + forceIndex
            unit.altitudeSameForForce = force.altitude.sameForForce === true
            // 入场回合：书里写在「B. 初期配置」或「D. 增援」条里，两种写法都收。
            // 只认 force.entryTurn 的话，「第 3 回合从地图 A 的任意边缘进入」
            // 写进 deployment 就完全不生效，增援会第 1 回合就冒出来。
            const rawEntryTurn = Number.isInteger(force.entryTurn) ? force.entryTurn
                : Number.isInteger(force.deployment?.entryTurn) ? force.deployment.entryTurn : null
            // 条件增援（剧本 10「己方首损后掷骰」）建队时不给入场回合，
            // 等 beginTurn 里的 resolveConditionalEntries 掷出来。
            unit.conditionalEntry = force.deployment?.conditionalEntry || null
            unit.triggerMapIndex = Number.isInteger(force.deployment?.triggerMapIndex) ? force.deployment.triggerMapIndex : null
            unit.entryTurn = rawEntryTurn === null ? (unit.conditionalEntry ? null : 1) : rawEntryTurn
            unit.deploymentRule = clone(force.deployment)
            unit.initialAltitudeOptions = choices ? [...choices] : null
            if (force.variant) {
                unit.scenarioAircraftId = force.variant.id || force.aircraftType
                if (force.variant.nameZh) unit.name.zh = force.variant.nameZh
                if (force.variant.nameEn) unit.name.en = force.variant.nameEn
            }
            unit.weapons = { hs: null, rh: null }; unit.ammo.hs = 0; unit.ammo.rh = 0
            for (const kind of ["hs", "rh"]) if (force.weapons?.[kind]) {
                unit.weapons[kind] = clone(force.weapons[kind]); unit.ammo[kind] = force.weapons[kind].quantity
            }
            if (force.overrides?.gunDisabled) { unit.gunClass = null; unit.gunAmmo = 0; unit.ammo.gun = 0 }
            // 规则 9.0(2)：轰炸状态的飞机只能在飞行状态表中心 9 格活动、移动力减 1。
            // 引擎里这个状态叫 misbombed，flight-state.js 的 restricted() 早就认它 ——
            // 缺的只是没人把飞机设进去。
            if (force.bomber === true) {
                unit.damageState = "misbombed"; unit.bomber = true; unit.bombsDropped = false
                // 剧本 8 的隐藏轰炸机：真假轰炸机都带这个标记，
                // 但只有 scenarioConfig.hiddenBombers 列出的阵营会被整体压制。
                if (force.hiddenBomber === true) unit.isHiddenBomber = true
            }
            units.push(unit); altitudeLog.push({ aircraftId: unit.id, side: force.side, altitude })
        }
    }
    return { units, altitudeLog }
}
// 脱离事件解析：从哪张图的哪条边飞出去的。
//
// exitEvent 的形状是 { from, to, heading }。方向不靠 heading 推 ——
// heading 是六向里的一个，而"图的哪条边"要看的是相对位移，
// 同一个 heading 在图角和图边可能对应不同的边。
function exitInfo(event) {
    if (!event || !event.from || !event.to)
        return null
    let paper
    try { paper = geometry.logicalToPaperHex(event.from) } catch (error) { return null }
    const dq = event.to.q - event.from.q
    const globalRow = position => position.r - Math.ceil((-position.q) / 2) + 1
    const drow = globalRow(event.to) - globalRow(event.from)
    // ★ 左右标签 2026-10-15 对调过。
    //
    // q = -column，所以列 01 在最左、列 29 在最右。
    //   从列 01 出发、dq > 0（q 变大 = 列变小）= 往**左**出图 -> "left"
    //   从列 29 出发、dq < 0（q 变小 = 列变大）= 往**右**出图 -> "right"
    // 原来写反了，和 DIRECTION_VECTORS 是同一个镜像错误。
    // 症状：剧本 3 的胜利条件 { mapIndex: 2, edge: "right" } 永远判不出来。
    const edge = paper.column === 1 && dq > 0 ? "left"
        : paper.column === data.map_spec.columns && dq < 0 ? "right"
        : paper.row === 1 && drow < 0 ? "top"
        : paper.row === data.map_spec.rows_per_map && drow > 0 ? "bottom" : null
    return { mapIndex: paper.mapIndex, column: paper.column, row: paper.row, edge }
}

function matchesCondition(game, condition) {
    const role = sideRole(game.scenarioConfig, condition.side)
    const own = game.aircraft.filter(unit => unit.owner === role)
    const enemy = game.aircraft.filter(unit => unit.owner !== role)
    if (condition.type === "enemy_destroyed_at_least") return enemy.filter(unit => unit.status === "destroyed").length >= condition.count
    if (condition.type === "own_undamaged") return own.every(unit => unit.status !== "damaged" && unit.status !== "destroyed" && unit.damageState === "normal" && !unit.crashed)
    // 脱离的判定两个字段取或：commitPlan 现在会把它们一起写，但老存档里
    // extend 系列的脱离只写了 status —— 只认 exited 会漏掉那些单位。
    const hasLeftBoard = unit => (unit.exited || unit.status === "exited") && !unit.crashed && unit.status !== "destroyed"
    // 剧本 9 / 剧本 8：只有**轰炸武装状态**的飞机飞出去才算数。
    // 规则原文「安哥拉方宣告了扔掉轰炸武装后，无法从地图A左侧离开地图来得分了」
    // —— 原来这条没判，扔掉炸弹照样拿分、照样凑速胜 ✗
    const stillBombing = unit => unit.damageState === "misbombed" && unit.bombsDropped !== true
    const exitedMatching = (unit, condition) => {
        if (!hasLeftBoard(unit)) return false
        if (condition.undamaged && unit.damageState !== "normal") return false
        if (condition.bombing && !stillBombing(unit)) return false
        // 有些条件只管某个机型（剧本 2 的 F-105、剧本 9 的 MiG-17、剧本 8 的轰炸型 MiG-21）
        if (condition.aircraftType && unit.aircraftTypeId !== condition.aircraftType) return false
        if (!condition.edge && condition.mapIndex === undefined) return true
        const info = exitInfo(unit.exitEvent)
        if (!info) return false
        if (condition.mapIndex !== undefined && info.mapIndex !== condition.mapIndex) return false
        return !condition.edge || info.edge === condition.edge
    }
    if (condition.type === "own_exited_at_least")
        return own.filter(unit => exitedMatching(unit, condition)).length >= condition.count
    // 剧本 6「直到游戏结束为止，索马里一方都没有一架轰炸机从地图B右侧离开的话，
    // 那么不论VP如何，都判定埃塞俄比亚一方获胜」—— 这是**反向**条件：
    // 一架都没出去才算成立。原来只有 own_exited_at_least，这条根本表达不了。
    if (condition.type === "own_exited_none")
        return own.filter(unit => exitedMatching(unit, condition)).length === 0
    // ★ 新增三类条件 —— 规则书里好几条胜利条件引擎原来判不了：
    //
    //   enemy_hit_all            敌方**全部**被击落或损伤（"击落或损伤全机"）
    //                            —— 原来只有 enemy_destroyed_at_least（只数击落），
    //                            贝卡高原和巴基斯坦 1988 都是"击落**或损伤**全机" ✓
    //   own_losses_less_than     己方被击落**少于** N 架
    //                            —— 原来只有 own_undamaged（一架都不许损），
    //                            而规则原文是"不被击落**大于等于 2 架**"，2 架以内都算达标
    //   own_reached_column       己方无伤抵达某张地图的某一列
    //                            —— 81192 的"无伤穿越 B 图右侧往左数 5 格的领海基线"
    if (condition.type === "enemy_hit_all")
        return enemy.length > 0 && enemy.every(unit =>
            unit.status === "destroyed" || unit.crashed || unit.status === "damaged" || unit.damageState === "damaged")

    if (condition.type === "own_losses_less_than") {
        const lost = own.filter(unit => unit.status === "destroyed" || unit.crashed).length
        return lost < condition.count
    }

    if (condition.type === "own_reached_column") {
        // 81192 的"美军无伤穿越 B 图右侧往左数 5 格的中国领海基线"。
        // 用 geometry.logicalToPaperHex 拿到列号（返回 {mapIndex, code, column, row}），
        // 列数从地图规格取，别写死。
        const columns = data.map_spec?.columns || data.map_spec?.map_columns || 29
        return own.some(unit => {
            if (unit.status === "destroyed" || unit.crashed) return false
            if (condition.undamaged && unit.damageState !== "normal") return false
            if (condition.aircraftType && unit.aircraftTypeId !== condition.aircraftType) return false
            if (!unit.position) return false
            let paper = null
            try { paper = geometry.logicalToPaperHex(unit.position) } catch (error) { return false }
            if (!paper) return false
            if (condition.mapIndex !== undefined && paper.mapIndex !== condition.mapIndex) return false
            // columnFromRight：从右侧数第几列（"右侧往左数 5 格" -> 列号 >= 总数-5+1）
            if (Number.isInteger(condition.columnFromRight))
                return paper.column >= columns - condition.columnFromRight + 1
            if (Number.isInteger(condition.columnFromLeft))
                return paper.column <= condition.columnFromLeft
            return true
        })
    }

    throw new RangeError("Unknown victory condition: " + condition.type)
}
// options.atEnd：是不是"整局结算"这一次调用。
//
// ★ 有些条件只在**结束那一刻**判，中途判会误触发。
//   典型是剧本 6 的反向条件「直到游戏结束为止，索马里一架轰炸机都没从地图B右侧离开
//   -> 埃塞俄比亚获胜」：开局就成立，而 commitPlan 里飞机一飞出地图就会调一次
//   evaluateVictory —— 不区分的话，任何一架飞机飞出去都会当场判埃塞俄比亚赢 ✗
//   所以这类条件标 onlyAtEnd，只有 finishScenario 那次调用才认。
function evaluateVictory(game, options = {}) {
    const victory = game.scenarioConfig?.victory
    if (!victory) return null
    for (const entry of victory.conditions || []) {
        if (entry.onlyAtEnd === true && options.atEnd !== true) continue
        if ((entry.all || []).every(condition => matchesCondition(game, condition)))
            return { result: entry.result, message: entry.message || null, condition: clone(entry) }
    }
    if (options.includeFallback !== false && victory.fallback === "draw") return { result: "draw", message: "平局", condition: null }
    return null
}

module.exports = { allPaperHexes, isEdgeHex, deploymentHexes, buildRoster, matchesCondition, evaluateVictory, exitInfo }
