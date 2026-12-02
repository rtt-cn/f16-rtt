"use strict"

const data = require("./data.js")

// 单位编号在界面上从 1 开始（面板里是"蓝1 蓝2 红3 红4"），
// 但 unit.id 是 0 起的。日志以前直接用 unit.id，于是出现「Blue #0」，
// 和面板的「蓝1」对不上 ✗ —— 日志统一 +1，跟面板走。
const ROLES = ["Blue", "Red"]
const DEVELOPMENT_SCENARIO = "Development Sandbox"
const KOREA_SCENARIO_ID = "korean-war-1950"
const KOREA_SCENARIO_NAME = "朝鲜战争1950（练习用剧本2）"
const PAKISTAN_SCENARIO_ID = "pakistan-air-war-1988"
const PAKISTAN_SCENARIO_NAME = "巴基斯坦空战1988"
const LINEBACKER_SCENARIO_ID = "linebacker"
const LINEBACKER_SCENARIO_NAME = "后卫行动"
const scenarioData = require("./data/scenarios.js")
const DEVELOPMENT_PROMPT = "Development Sandbox：自建调试剧本。"
const MODULE_VERSION = 4

exports.roles = ROLES
// 剧本列表直接来自 data/scenarios.js（剧本书 20 个剧本 + 调试用的 Development Sandbox）。
// 以前是硬编码四个名字，每加一个剧本都要回来改这里。
exports.scenarios = [...Object.values(scenarioData.scenarios).map(scenario => scenario.name), DEVELOPMENT_SCENARIO]
exports.default_scenario = KOREA_SCENARIO_NAME

// ---------------------------------------------------------------------------
// 剧本可选规则
//
// 这三条在书里都不是默认规则：
//   剧本 2 / 3 的「(7)(6) 剧本变体」—— 史实向的替换
//   剧本 11 / 18 的王牌修正 —— 书上明确写「（双方合意才能使用）」
// 所以它们必须在**建局选剧本时**就勾选，而不是默认开着。
// 键名就是建局表单的字段名，setup() 里从这里读。
// ---------------------------------------------------------------------------
const SCENARIO_OPTIONS = {
    ["滚雷行动"]: [
        { key: "variant_no_gun", label: "F-4 不搭载机炮（史实向）",
          note: "滚雷行动时美空军的 F-4 并没搭载 C 或 D 型机炮，机炮弹药设为 0。" },
        { key: "variant_mig19_to_mig17", label: "MiG-19 换成 MiG-17（史实向）",
          note: "北越军的 MiG-19 并不是通常装备，换成只有机炮没有导弹的 MiG-17。" }
    ],
    [LINEBACKER_SCENARIO_NAME]: [
        { key: "variant_no_gun", label: "F-4 不搭载机炮（史实向）",
          note: "美海军装备的 F-4 为 J 型，并没有搭载机炮，机炮弹药设为 0。" },
        { key: "variant_mig19_to_mig17", label: "MiG-19 换成 MiG-17（史实向）",
          note: "同剧本 2，换成只有机炮没有导弹的 MiG-17。" }
    ],
    ["金门岛上空 1967"]: [
        { key: "optional_ace", label: "启用王牌飞行员（双方合意）",
          note: "F-104 两架、J-6 一架是王牌。机炮攻击骰点 -1；成为 HS 或机炮目标时对手骰点 +1。" }
    ],
    ["击落戴维斯"]: [
        { key: "optional_ace", label: "启用王牌飞行员（双方合意）",
          note: "戴维斯与张积慧各是王牌。机炮攻击骰点 -1；成为机炮目标时对手骰点 +1。" }
    ]
}
exports.scenario_options = SCENARIO_OPTIONS

// 表单里勾了才是 true（express.urlencoded 的 checkbox 值会被 options_json_replacer 转成 true）
function optionOn(options, key) {
    if (!options) return false
    const value = options[key]
    return value === true || value === "true" || value === "on" || value === 1 || value === "1"
}

// RTT commit 3357ce3 calls ready(scenario, options, players) before a game starts.
// The stored options argument is normally a JSON string; this check is pure and
// deliberately does not normalize or mutate any caller-owned value.
// 把勾选的剧本选项翻译成 scenarioConfig 上的改动。
// 在 newScenarioSetup 里调用 —— 那时 config 刚 clone 出来，还没建队。
function applyScenarioOptions(game, options) {
    if (!options) return
    const config = game.scenarioConfig
    if (!config) return
    const applied = []

    if (optionOn(options, "variant_no_gun")) {
        // 书：「可以将 F-4 的机炮弹药设置为 0」
        for (const force of config.forces) {
            if (force.aircraftType !== "f-4") continue
            force.overrides = { ...(force.overrides || {}), gunDisabled: true }
        }
        applied.push("F-4 不搭载机炮")
    }

    if (optionOn(options, "variant_mig19_to_mig17")) {
        // 书：「MiG-19 换成 MiG-17（武装只有机炮没有导弹）」
        for (const force of config.forces) {
            if (force.aircraftType !== "mig-19") continue
            force.aircraftType = "mig-17"
            force.weapons = {}
        }
        applied.push("MiG-19 换 MiG-17")
    }

    // 王牌：书里写「（双方合意才能使用）」，不勾就是普通剧本
    if (!optionOn(options, "optional_ace") && config.aces) {
        delete config.aces
    } else if (optionOn(options, "optional_ace")) {
        applied.push("启用王牌")
    }

    if (applied.length) game.log.push("启用可选规则：" + applied.join("、") + "。")
}

exports.ready = function (scenario, options, players) {
    if (!exports.scenarios.includes(scenario) || !Array.isArray(players) || players.length !== ROLES.length)
        return false
    let parsedOptions = options
    if (typeof options === "string") {
        try { parsedOptions = JSON.parse(options) }
        catch (error) { return false }
    }
    if (parsedOptions === null || parsedOptions === undefined) parsedOptions = {}
    if (typeof parsedOptions !== "object" || Array.isArray(parsedOptions)) return false
    const roles = players.map(player => player && player.role)
    return ROLES.every(role => roles.filter(value => value === role).length === 1)
}

function copy_options(options) {
    if (!options || typeof options !== "object" || Array.isArray(options))
        return {}

    try {
        return JSON.parse(JSON.stringify(options))
    } catch (error) {
        return {}
    }
}

exports.finish = function (state, result, message) {
    state.state = "game_over"
    state.active = "None"
    state.result = result
    state.victory = message
    if (Array.isArray(state.log) && typeof message === "string" && message)
        state.log.push(message)
    return state
}

exports.query = function (state, player, q, params) {
    void state
    void player
    void params

    if (q === "module_version")
        return MODULE_VERSION
    if (q === "data_schema_version")
        return data.schema_version
    return null
}

const combat = require("./modules/combat.js")
exports.getGunThreshold = combat.getGunThreshold
exports.getHsThreshold = combat.getHsThreshold
exports.getRhThreshold = combat.getRhThreshold
exports.resolveGunRoll = combat.resolveGunRoll
exports.resolveMissileRoll = combat.resolveMissileRoll
exports.validateHsGeometry = combat.validateHsGeometry
exports.validateRhGeometry = combat.validateRhGeometry

// RTT development sandbox turn-cycle implementation.
const cards = require("./data/aircraft-cards.js")
const geometry = require("./modules/map-geometry.js")
const flightState = require("./modules/flight-state.js")
const flight = require("./modules/flight-movement.js")
const gun = require("./modules/gun-combat.js")
const hs = require("./modules/hs-combat.js")
const rh = require("./modules/rh-missile.js")
const radar = require("./modules/radar.js")
const special = require("./modules/special-maneuvers.js")
const scenarioFramework = require("./modules/scenario-framework.js")
// 「离开地图」的文案 —— 创建页剧本简报和局内剧本弹窗共用这一份，见 modules/edge-brief.js
const edgeBrief = require("./modules/edge-brief.js")
const PHASES = ["determine_order", "choose_flight_state", "move_aircraft", "post_move_attack", "choose_attack_target", "rh_resolution", "rh_launch", "end_turn"]
const clone = value => JSON.parse(JSON.stringify(value))
const byId = (game, id) => {
    const unit = game.aircraft.find(a => a.id === id)
    if (!unit) throw new RangeError("Unknown aircraft: " + id)
    return unit
}
const card = id => {
    const value = cards.find(c => c.id === id)
    if (!value) throw new RangeError("Unknown aircraft type: " + id)
    return value
}
function setPhase(game, phase) { game.phase = phase; game.state = phase }
function makeUnit(id, owner, type, hex, altitude, heading) {
    const c = card(type)
    return { id, aircraftId: id, owner, aircraftTypeId: type, name: clone(c.names),
        position: geometry.paperHexToLogical(1, hex), altitude, heading,
        lastEntryDirection: null, lastEntryHeading: null,
        flightStateId: "level_straight", selectedFlightStateId: null,
        status: "normal", damageState: "normal", exited: false, crashed: false,
        gunClass: c.combat.gunClass, gunAmmo: c.combat.gunCount || 0, radarValue: c.combat.radarLock,
        hsCapacity: c.combat.missiles.hs?.count || 0,
        ammo: { gun: c.combat.gunCount || 0, hs: 0, rh: 0 },
        weapons: { hs: null, rh: null },
        attackUsedThisTurn: false, attackTypeUsed: null, readyForAttack: false,
        gunUsedThisTurn: false, readyForGunAttack: false, radarAttemptedThisTurn: false, actedThisTurn: false }
}
function determineInitiativeOrder(game) {
    const roleOrder = [game.player1Role || ROLES[0], game.player2Role || ROLES[1]]
    // 必须排除还没进场的单位：增援（entryTurn > 当前回合）的 position 是 null，
    // 混进行动顺序会在移动阶段炸 "position must be an axial coordinate object"。
    return game.aircraft.filter(a => a.deployed !== false && a.position &&
        !a.exited && !a.crashed && a.status !== "destroyed" && a.status !== "exited").slice().sort((a, b) =>
        a.altitude - b.altitude || roleOrder.indexOf(a.owner) - roleOrder.indexOf(b.owner) || a.id - b.id
    ).map(a => a.id)
}
// 按回合生效的剧本限制。
//
// 剧本 2：「美军所有军机到第 2 回合为止都可以进行回旋，但无法变更高度层。
//          第 3 回合开始取消限制。」
// 写成 { player2: { noAltitudeChangeUntilTurn: 3 } }。
// 王牌修正（剧本 11 / 18）。
//
// 书：「王牌飞行员进行机炮攻击时骰点 -1。并且成为 HS 导弹和机炮攻击目标时，
//      对手的骰点 +1。」「双方玩家自由选择王牌乘坐哪架飞机并秘密记录。
//      玩家使用王牌修正时向对手公开。」
//
// 引擎负责**修正本身**和「哪些机型能出几个王牌」；
// 「秘密记录 / 什么时候公开」是桌面上的信息博弈，这里不模拟 ——
// 但只有该方自己会收到 declare_ace 选项，对面看不到。
function aceQuota(game, side) {
    const table = game.scenarioConfig?.aces
    const value = table?.[side]
    return Number.isInteger(value) ? value : 0
}

function acesOf(game, side) {
    return game.aircraft.filter(unit => unit.scenarioSide === side && unit.isAce === true)
}

// 剧本级可选升级。
//
// 剧本 9：「※南非玩家可以选择 1 架搭载 2 枚 RH 导弹（法国产）」
// 规则没写怎么选，所以做成部署阶段的一次性动作，一方只能用一次。
// 剧本 8 的隐藏轰炸机。
//
// 书：「印度方在游戏开始前，秘密写下装备轰炸装备的飞机编号。
//      游戏开始时所有飞机都搭载导弹（轰炸机的导弹为假的）。
//      在印度方希望的时间点或者在剧本开始后执行最初的攻击时，印度方将其公开。
//      到轰炸机公开为止，印度方全部的单位都受到轰炸机的限制，移动力 -1。
//      因此印度方攻击时必须公开谁是轰炸机。」
//
// 机械部分是三件事：
//   1. 开局**全队**吃轰炸限制（不是只有那两架）
//   2. 真轰炸机自己一直挂着，且不能扔（剧本 8 的 bomberRules 已经这么写了）
//   3. 公开之后，非轰炸机恢复正常
// 「秘密记录」是桌面上的信息博弈，数字实现里双方看同一张棋盘，不做视图遮挡。
function hiddenBomberSides(game) {
    const table = game.scenarioConfig?.hiddenBombers
    return Array.isArray(table) ? table : []
}

function revealBombers(game, side) {
    if (!hiddenBomberSides(game).includes(side) || game.flags.bombersRevealed?.[side]) return false
    game.flags.bombersRevealed = { ...(game.flags.bombersRevealed || {}), [side]: true }
    const units = game.aircraft.filter(unit => unit.scenarioSide === side)
    for (const unit of units) {
        if (unit.isHiddenBomber) continue
        // 非轰炸机解除限制；真轰炸机照旧挂着
        if (unit.status !== "damaged") unit.damageState = "normal"
    }
    const names = units.filter(unit => unit.isHiddenBomber).map(unit => "#" + (unit.id + 1) + " " + unit.name.zh)
    game.log.push(`${game.factions[units[0]?.owner]}公开轰炸机：${names.join("、")}。其余飞机解除轰炸限制。`)
    return true
}

function canRevealBombers(game, unit) {
    const side = unit.scenarioSide
    if (!hiddenBomberSides(game).includes(side)) return false
    if (game.flags.bombersRevealed?.[side]) return false
    return true
}

function upgradeSpecOf(unit) { return unit.deploymentRule?.optionalUpgrade || null }

function canTakeUpgrade(game, unit) {
    const spec = upgradeSpecOf(unit)
    if (!spec || unit.upgradeTaken) return false
    if (unit.deployed) return false
    const used = game.aircraft.filter(other => other.scenarioSide === unit.scenarioSide && other.upgradeTaken).length
    const quota = Number.isInteger(spec.perSide) ? spec.perSide : 1
    return used < quota
}

function takeUpgrade(game, unit) {
    const spec = upgradeSpecOf(unit)
    unit.weapons[spec.kind] = { family: spec.family, quantity: spec.quantity }
    unit.ammo[spec.kind] = spec.quantity
    unit.upgradeTaken = true
    game.log.push(`${game.factions[unit.owner]} ${unit.name.zh} #${unit.id + 1}选择加挂 ${spec.quantity} 枚 ${spec.kind.toUpperCase()} 导弹（${spec.family}）。`)
}

function canDeclareAce(game, unit) {
    if (aceQuota(game, unit.scenarioSide) < 1) return false
    if (unit.isAce) return true                    // 还能取消
    if (unit.aceLocked) return false               // 对面已经看过这张牌，不能再换
    return acesOf(game, unit.scenarioSide).length < aceQuota(game, unit.scenarioSide)
}

function declareAce(game, unit) {
    if (unit.isAce) { unit.isAce = false; game.log.push(`${game.factions[unit.owner]} 撤回 #${unit.id + 1} 的王牌身份。`); return }
    unit.isAce = true
    game.log.push(`${game.factions[unit.owner]} 指定 #${unit.id + 1} 为王牌飞行员。`)
}

// 王牌开火 -1
function aceAttackModifier(game, attacker) {
    if (attacker?.isAce !== true) return 0
    attacker.aceLocked = true          // 书：「玩家使用王牌修正时向对手公开」-> 公开后不能再换人
    return -1
}
function aceTargetModifier(game, target) {
    if (target?.isAce !== true) return 0
    target.aceLocked = true
    return 1
}
// 打王牌 +1
function aceTargetModifier(game, target) { return target?.isAce === true ? 1 : 0 }

function turnRestrictionFor(game, unit) {
    const table = game.scenarioConfig?.turnRestrictions
    return table?.[unit.scenarioSide] || null
}

function profileOptions(unit, stateId, game) {
    const p = flight.getFlightProfile(unit.aircraftTypeId, stateId, unit.damageState)
    // 剧本 2 的「无法变更高度层」：把可选高度压成只剩 0（不变）。
    // 压在这里而不是压状态列表 —— 那样整架飞机都动不了，而书里
    // 说的是「可以回旋但不能变高度」，飞机照飞。
    const lock = game ? turnRestrictionFor(game, unit) : null
    const altitudeLocked = Number.isInteger(lock?.noAltitudeChangeUntilTurn) && game.turn < lock.noAltitudeChangeUntilTurn
    const altitude = altitudeLocked ? [0]
        : p.altitudeChangeOptions.filter(n => unit.altitude + n >= data.altitude.min && unit.altitude + n <= data.altitude.max)
    // 高度飞行包线过滤后可能为空（已经在最低/最高层）——
    // 那种情况给 0（高度不变）保住这一格，而不是整格剔掉 ✗
    const altitudeSafe = altitude.length ? altitude : [0]
    return { movement: [...p.movementOptions],
        altitude: altitudeSafe,
        turns: p.turnOptions.length ? [...p.turnOptions] : [0] }
}
function legalStates(game, unit) {
    const result = flightState.getReachableFlightStates(unit.flightStateId, unit, unit.damageState)
    if (result.status !== "ok") return []
    // 剧本 6：「第 2 回合开始，各个飞机单位可以解除轰炸武装，
    //          但在**该回合**不能采取爬升和急速爬升的飞行姿势。」
    const climbBlocked = game.scenarioConfig?.combatRules?.dropBombsBlocksClimb === true
        && unit.bombsDroppedThisTurn === true
    return result.states.filter(id => {
        if (climbBlocked && id.includes("climb")) return false
        // 只要求"能算出这一格的代价"，不要求每一项都非空 ——
        // 空缺（卡片上的 "-"）在 getFlightProfile 里已经统一成 0 ✓
        // 原来这里要求三个列表都非空，等于把"不适用"误判成"不可选" ✗
        try { const o = profileOptions(unit, id, game); return o.movement.length > 0 }
        catch (error) { console.error("[f16] 计算飞行状态 " + id + " 的代价失败：", error && error.message); return false }
    })
}
function beginSelection(game) {
    setPhase(game, "choose_flight_state")
    while (game.stateSelectionQueue.length) {
        const unit = byId(game, game.stateSelectionQueue[0])
        if (!unit.exited && !unit.crashed && unit.status !== "destroyed" && unit.status !== "exited") {
            game.currentAircraftId = unit.id; game.active = unit.owner; return
        }
        game.stateSelectionQueue.shift()
    }
    beginMovement(game)
}
// ★ 合法性审查模式：**不问**"你要用多少"，直接按范围上限开局。
//
// 性能卡上「移动力 3~4」「高度层变化 1~2」这种是**范围**，
// 规则 10.0(3) 说「只要在该范围内行动即可」—— 所以：
//   - 额度取范围里绝对值最大的那个（4 / +2 / -2 …），相当于给足活动空间
//   - 玩家在移动过程中自己决定走几格、爬几层
//   - 什么时候能结束，由 canFinishFlightPlan 按**实际用量是否落在范围内**判
//
// 原来这里是"只有一个选项时才自动填"，于是每次行动前都要先问一遍
// 移动力/高度/回旋 —— 那是**分配模式**，不是合法性审查模式，玩家不想要 ✗
//
// 取绝对值最大的那个：高度可能是负的（下降），直接 Math.max 会永远选到 -1。
function widestOption(list) {
    let best = list[0]
    for (const v of list) if (Math.abs(v) > Math.abs(best)) best = v
    return best
}

function autoFill(p) {
    for (const key of ["movement", "altitude", "turns"])
        if (p[key] === null && p.options[key].length) p[key] = widestOption(p.options[key])
}
function makePlanIfReady(game) {
    const p = game.pendingSelections
    if (!p || p.movement === null || p.altitude === null || p.turns === null) return
    const unit = byId(game, p.aircraftId)
    // p.options.altitude 是 flightOptionsFor 给出的**有效**高度选项 ——
    // 剧本 2 的「不能变高度」会把它压成 [0]，卡面却是 [3]。
    // 必须把这一份传下去，否则 createFlightPlan 拿卡面校验会直接抛错 ✗
    game.pendingFlightPlan = flight.createFlightPlan(unit, p.flightStateId,
        { movementAllowance: p.movement, altitudeChange: p.altitude, turnAllowance: p.turns },
        { boundaryRule: game.boundaryRule, mapCount: boardMapCount(game), altitudeOptions: p.options.altitude })
    game.pendingSelections = null
    // 不在这里写 unit.altitude：规则 10.1(2) 说高度变化与地图移动同时进行，
    // 计划里的 altitude 会随 altitude_step 逐步变化，结束时由 commitPlan 写回。
}
function beginUnitMovement(game) {
    while (game.movementQueue.length) {
        const unit = byId(game, game.movementQueue[0])
        if (unit.exited || unit.crashed || unit.status === "destroyed" || unit.status === "exited") { game.movementQueue.shift(); continue }
        if (!unit.selectedFlightStateId) throw new Error("Aircraft has no selected flight state")
        game.currentAircraftId = unit.id; game.active = unit.owner
        // 本次移动的起点与轨迹。日志只记"动作"（从哪到哪），
        // 逐步的"向前移动/左转/结束移动"不再单独入日志；
        // 轨迹留着给地图画航迹（保留最近两次）。
        game.moveTrace = { aircraftId: unit.id, fromPosition: clone(unit.position),
            fromAltitude: unit.altitude, fromHeading: unit.heading, path: [], turns: 0 }
        game.pendingSelections = { aircraftId: unit.id, flightStateId: unit.selectedFlightStateId,
            options: profileOptions(unit, unit.selectedFlightStateId, game), movement: null, altitude: null, turns: null }
        autoFill(game.pendingSelections); makePlanIfReady(game); return
    }
    beginRhResolutionPhase(game)
}
function beginMovement(game) {
    setPhase(game, "move_aircraft"); game.currentAircraftId = null; game.active = null
    beginUnitMovement(game)
}
// ---------------------------------------------------------------------------
// 规则 3.2「地图不足时」
//
// 「飞机单位要飞出地图外那样导致地图不足时，可以使用未放置飞机的地图以作补充。」
// 一副棋一共 3 张图（2.0 配件），所以能补的上限是 3 张。
//
// 补充只能**往下长** —— 三张图是竖着拼的（地图的行号跨图连续，见 map_spec.
// stitching.numbered_rows_are_consistent），往下接一张就是行号继续往下排。
// 左右两侧飞出去补不了图（那是列方向），那种情况规则 3.2 的第二句管：
// 「可在不变换飞机相对位置的前提下，移动战斗单位进行调整」—— 等价于平移棋盘，
// 本实现没做，飞出去的单位会被标记为脱离。
// ---------------------------------------------------------------------------
function boardMapCount(game) {
    return (game.mapCount || 1) + (game.boardExtension || 0)
}

// 按机体的落点判断需不需要补图。返回是否补了。
// 落点是不是已经在棋盘外（棋盘 = 补完图之后的张数）
function outsideBoard(game, position) {
    if (!position || !Number.isInteger(position.q) || !Number.isInteger(position.r))
        return false
    const column = -position.q
    if (column < 1 || column > data.map_spec.columns)
        return true
    const globalRow = position.r - Math.ceil(column / 2) + 1
    return globalRow < 1 || globalRow > boardMapCount(game) * data.map_spec.rows_per_map
}

function growBoardFor(game, position) {
    if (!position || game.boundaryRule !== "extend")
        return false
    const column = -position.q
    if (column < 1 || column > data.map_spec.columns)
        return false                       // 左右飞出，补图解决不了
    const globalRow = position.r - Math.ceil(column / 2) + 1
    const have = boardMapCount(game) * data.map_spec.rows_per_map
    if (globalRow <= have)
        return false
    const needed = Math.ceil(globalRow / data.map_spec.rows_per_map)
    const spare = data.map_spec.map_count - (game.mapCount || 1)
    const grow = Math.max(0, Math.min(needed - boardMapCount(game), spare - (game.boardExtension || 0)))
    if (grow <= 0)
        return false
    game.boardExtension = (game.boardExtension || 0) + grow
    game.log.push("按规则 3.2 补上 " + grow + " 张地图（现在棋盘 " + boardMapCount(game) + " 张）。")
    return true
}

// 条件增援。
//
// 剧本 10 写的是「双方都在己方有 1 架飞机被击落的回合结束时掷出 1 个骰子，
// 骰点的回合数后有增援登场」—— 没有固定入场回合，得等触发条件成立。
// 这种单位建队时 entryTurn 留空，每个回合开始检查一次：
// 己方出现首损后掷骰，把结果换算成绝对回合数写回 entryTurn，
// 后面就交给普通的「entryTurn <= 当前回合」逻辑。
function resolveConditionalEntries(game) {
    for (const unit of game.aircraft) {
        if (!unit.conditionalEntry || Number.isInteger(unit.entryTurn)) continue
        if (unit.deployed || unit.status === "destroyed" || unit.exited || unit.crashed) continue
        const spec = unit.conditionalEntry
        if (spec === "enemy_entered_map") {
            // 剧本 9：「南非方单位从地图 B 进入回合的**下一个回合**，
            //          安哥拉的增援 MiG-23 从地图 C 的右侧格子登场。」
            const target = Number.isInteger(unit.triggerMapIndex) ? unit.triggerMapIndex : 1
            const arrived = game.aircraft.some(other => other.owner !== unit.owner
                && other.position && Number.isInteger(other.entryTurn)
                && unitMapIndex(game, other) === target)
            if (!arrived) continue
            unit.entryTurn = game.turn + 1
            game.log.push(`${game.factions[unit.owner]} ${unit.name.zh} #${unit.id + 1}增援：对方已进入地图 ${String.fromCharCode(65 + target)}，下回合登场。`)
            continue
        }
        const own = game.aircraft.filter(other => other.owner === unit.owner)
        if (!own.some(other => other.status === "destroyed")) continue
        const roll = random(6, game) + 1
        unit.entryTurn = game.turn + roll
        game.log.push(`${game.factions[unit.owner]} ${unit.name.zh} #${unit.id + 1}增援：己方已有损失，1D6=${roll} 回合后登场。`)
    }
}

// 剧本 17 的两套独立机制。
//
// 尾扰动格：EP-3C 左右侧后方 1 格、高度层 ±1 的格子。
//   J-8II 闯入需掷 2D6，≤6 则飞机受损，之后每回合高度自动下降 6，
//   需往领海基线方向（地图 B 边缘）撤退。地图内高度跌到 0 即坠海。
// 碰撞判定：EP-3C 与 J-8II 同格时掷 2D6，≤8 则 J-8II 尾翼被撞掉坠海；
//   美机亦受损，每回合高度自动下降 4。
//
// 「左右侧后方 1 格」直接用相对方位判 —— 距离 1 且方位是 rear_side，
// 比手算六个邻居方向可靠。
function hazardRules(game) { return game.scenarioConfig?.specialHazards || null }

function forcedDescentOf(game, unit) {
    return Number.isInteger(unit.forcedDescent) ? unit.forcedDescent : 0
}

function crashIntoSea(game, unit, reason) {
    unit.crashed = true
    unit.status = "destroyed"; unit.damageState = "damaged"
    game.log.push(`${game.factions[unit.owner]} ${unit.name.zh} #${unit.id + 1}${reason}，${unit.altitude} 高度坠海。`)
}

function applyForcedDescent(game) {
    for (const unit of game.aircraft) {
        const drop = forcedDescentOf(game, unit)
        if (drop <= 0) continue
        if (unit.status === "destroyed" || unit.crashed || unit.exited) continue
        unit.altitude = Math.max(0, unit.altitude - drop)
        game.log.push(`${game.factions[unit.owner]} ${unit.name.zh} #${unit.id + 1}因受损自动下降 ${drop} 层，现高度 ${unit.altitude}。`)
        if (unit.altitude <= 0) crashIntoSea(game, unit, "高度归零")
    }
}

// 落格之后判定尾扰动 / 碰撞
function checkHazards(game, mover) {
    const rules = hazardRules(game)
    if (!rules || !mover.position) return
    const others = game.aircraft.filter(other => other !== mover && other.owner !== mover.owner
        && other.status !== "destroyed" && !other.crashed && !other.exited && other.position)

    for (const other of others) {
        const distance = geometry.hexDistance(mover.position, other.position)
        // 碰撞：同格
        if (distance === 0 && rules.collision) {
            const dice = [random(6, game) + 1, random(6, game) + 1]
            const roll = dice[0] + dice[1]
            game.log.push(`${mover.name.zh} #${mover.id + 1} 与 ${other.name.zh} #${other.id + 1} 同格，碰撞判定 2D6=${dice[0]}+${dice[1]}=${roll}/${rules.collision.threshold}。`)
            if (roll <= rules.collision.threshold) {
                crashIntoSea(game, mover, "尾翼被撞掉")
                other.status = "damaged"; other.damageState = "damaged"
                other.forcedDescent = Math.max(other.forcedDescent || 0, rules.collision.altitudeDropPerTurn)
            }
            continue
        }
        // 尾扰动：距离 1、方位是侧后方、高度在窗口内
        if (distance === 1 && rules.wakeTurbulence) {
            const spec = rules.wakeTurbulence
            if (spec.sourceAircraftType && other.aircraftTypeId !== spec.sourceAircraftType) continue
            if (gun.classifyRelativeAspect(other, mover) !== "rear_side") continue
            const window = Number.isInteger(spec.altitudeWindow) ? spec.altitudeWindow : 1
            if (Math.abs(mover.altitude - other.altitude) > window) continue
            const dice = [random(6, game) + 1, random(6, game) + 1]
            const roll = dice[0] + dice[1]
            game.log.push(`${mover.name.zh} #${mover.id + 1} 闯入 ${other.name.zh} #${other.id + 1} 的尾扰动格，2D6=${dice[0]}+${dice[1]}=${roll}/${spec.threshold}。`)
            if (roll <= spec.threshold) {
                mover.status = "damaged"; mover.damageState = "damaged"
                mover.forcedDescent = Math.max(mover.forcedDescent || 0, spec.altitudeDropPerTurn)
                game.log.push(`${mover.name.zh} #${mover.id + 1} 受尾扰动损伤，每回合自动下降 ${spec.altitudeDropPerTurn} 层。`)
            }
        }
    }
}

function beginTurn(game) {
    applyForcedDescent(game)
    resolveConditionalEntries(game)
    const due = game.aircraft.filter(unit => unit.deployed === false
        && Number.isInteger(unit.entryTurn) && unit.entryTurn <= game.turn).map(unit => unit.id)
    if (due.length) {
        game.deploymentQueue = due; game.deploymentReturnPhase = "begin_turn"
        beginDeploymentUnit(game); return
    }
    setPhase(game, "determine_order"); game.active = null; game.currentAircraftId = null
    game.pendingFlightPlan = null; game.pendingSelections = null; game.pendingAttack = null
    for (const unit of game.aircraft) {
        unit.selectedFlightStateId = null; unit.actedThisTurn = false
        unit.attackUsedThisTurn = false; unit.attackTypeUsed = null; unit.readyForAttack = false
        unit.gunUsedThisTurn = false; unit.readyForGunAttack = false
        unit.radarAttemptedThisTurn = false
        unit.bombsDroppedThisTurn = false
    }
    game.initiativeOrder = determineInitiativeOrder(game)
    game.stateSelectionQueue = [...game.initiativeOrder]; game.movementQueue = [...game.initiativeOrder]
    game.rhResolutionQueue = []; game.rhLaunchQueue = []
    game.log.push(`回合 ${game.turn} 开始。`)
    game.log.push("行动顺序：" + game.initiativeOrder.map(id => byId(game, id).owner + " #" + (id + 1)).join(" → "))
    beginSelection(game)
}
function commitPlan(game) {
    const p = game.pendingFlightPlan
    if (!p || !p.completed) throw new Error("Flight plan is not complete")
    const unit = byId(game, p.aircraftId)
    const trace = (game.moveTrace && game.moveTrace.aircraftId === unit.id) ? game.moveTrace : null
    Object.assign(unit, { position: clone(p.position), altitude: p.altitude, heading: p.heading,
        lastEntryDirection: p.lastEntryDirection, lastEntryHeading: p.lastEntryDirection,
        flightStateId: p.flightStateId, selectedFlightStateId: null,
        exited: p.exited, crashed: p.crashed, actedThisTurn: true })
    // 规则 3.2 的第二句是「如果还是不够，可在不变换飞机相对位置的前提下，
    // 移动战斗单位进行调整」—— 也就是平移棋盘。本实现没做平移，
    // 所以 extend 模式下补不出图的情况（已经 3 张、或从左右边飞出去）
    // 退而求其次按脱离处理：单位从棋盘上移除，不然它停在画不出来的坐标上，
    // 界面上只显示「界外」，玩家完全看不到它。
    // ★ 越界不必再限定 extend：forbidden 下坐标理论上出不去，真出去了也该按脱离处理
    //   （剧本 10 特殊规则 4：「移动结束时如果飞机处于地图外侧则被除去」）。
    const outOfBoard = outsideBoard(game, p.position)
    const leftBoard = p.exited || outOfBoard
    if (leftBoard) {
        unit.status = "exited"
        // ★ status 和 exited 必须一起改。
        //   原来只改 status，于是 extend 模式下从左右侧（或补不出图时从上下侧）
        //   飞出去的单位 exited=false —— 而 exitScoring 与 own_exited_at_least 读的都是
        //   unit.exited，这种脱离永远拿不到分、也永远不触发胜利条件；
        //   侧边栏又按 exited 判"还在不在场"，于是飞机没了却显示「正常」✗
        unit.exited = true
        unit.exitEvent = clone(p.exitEvent) || (trace
            ? { from: clone(trace.fromPosition), to: clone(p.position), heading: p.lastEntryDirection }
            : null)
    }
    // 一条日志记完一次移动：从哪到哪、高度变化、回旋次数。
    // 前缀 [move] 供前端识别成"分栏标题"（侧边栏按每次移动分栏）。
    if (trace) {
        const boardMaps = boardMapCount(game)
        const from = paperHexOf(trace.fromPosition, boardMaps)
        const to = paperHexOf(p.position, boardMaps)
        const bits = []
        if (from && to && from !== to) bits.push(from + "→" + to)
        else if (to) bits.push("停留 " + to)
        // ★ 落点已在棋盘外时 to 是 null，原来两个分支都不进、bits 空掉，
        //   最后拼出「原地不动」—— 飞机明明飞出去了，日志说它没动 ✗
        else if (from) bits.push(from + "→地图外")
        if (trace.fromAltitude !== p.altitude) bits.push("高度 " + trace.fromAltitude + "→" + p.altitude)
        if (trace.turns) bits.push("回旋 " + trace.turns + " 次")
        if (p.exited) bits.push("飞出地图")
        else if (leftBoard) bits.push("飞出地图（棋盘补不出图，按脱离处理）")
        if (p.boundaryStuck) bits.push("前方是地图边界，剩余移动力消耗不掉")
        if (p.crashed) bits.push("坠毁")
        game.log.push("[move]" + unit.owner + " #" + (unit.id + 1) + " " + unit.name.zh + " " + (bits.join("，") || "原地不动") + "。")
        // 保留最近两次移动的航迹
        const trails = Array.isArray(unit.trails) ? unit.trails : []
        trails.push({ turn: game.turn, path: trace.path, from: clone(trace.fromPosition),
            to: p.position ? clone(p.position) : null, exited: leftBoard })
        unit.trails = trails.slice(-2)
    }
    game.moveTrace = null
    cleanupRadarLocks(game)
    game.pendingFlightPlan = null; game.pendingSelections = null
    if (p.exited) {
        const victory = scenarioFramework.evaluateVictory(game, { includeFallback: false })
        if (victory) { finishScenario(game, victory); return }
    }
    unit.readyForAttack = !rh.isAircraftGuiding(game, unit.id); unit.readyForGunAttack = unit.readyForAttack
    if (!unit.exited && !unit.crashed && unit.status !== "destroyed" &&
        (rh.isAircraftGuiding(game, unit.id) || getAvailableAttackWeapons(game, unit.id).length)) {
        game.pendingAttack = null
        setPhase(game, "post_move_attack"); game.currentAircraftId = unit.id; game.active = unit.owner; return
    }
    finishGunWindow(game, unit)
}
function archiveGuidance(game, guidance) {
    game.rhGuidance = game.rhGuidance.filter(g => g.id !== guidance.id)
    game.rhHistory.push(guidance)

    // 锁定标记的处理放在**这一处** —— 判定命中/未命中、射程外自动取消、
    // 玩家主动中止，三条终态路径都汇到 archiveGuidance ✓
    // （之前只在 resolve 里处理，取消那条路就把标记留在地图上了 ✗）
    //
    // 规则 14.2(4)：中止导引 —— 「将锁定标记从目标单位上取下」✓ 两种规则都要取
    // 规则 14.2(6)：命中判定后 —— 「与是否命中无关，去除锁定标记」
    // 规则 15.1(1)：  但**可选规则**下，「目标若逃不出锁定范围，雷达锁定继续维持」
    //                 （继续挂着才能给机炮攻击 -1 的修正）
    const ended = guidance.status === "cancelled" || guidance.status === "aborted"
    if (ended || !game.optionalRadarRules) {
        clearRadarLock(game, guidance.launcherId, ended ? "rh_" + guidance.status : "rh_resolved")
    } else {
        cleanupRadarLocks(game)
    }
}
function cleanupRadarLocks(game) {
    const result = radar.cleanupRadarLocks(game)
    game.radarLocks = result.kept
    for (const lock of result.removed) {
        game.radarLockHistory.push(lock)
        game.log.push(`雷达锁定 ${lock.id} 解除：${lock.reason}。`)
    }
    return result
}
function cancelRhGuidance(game, guidanceId, reason) {
    const guidance = game.rhGuidance.find(g => g.id === guidanceId && g.status === "guiding")
    if (!guidance) return false
    archiveGuidance(game, { ...guidance, status: "cancelled", endedTurn: game.turn, reason })
    game.log.push(`RH导引 ${guidance.id} 自动解除：${reason}。`)
    return true
}
function advanceRhResolutionQueue(game) {
    while (game.rhResolutionQueue.length) {
        const id = game.rhResolutionQueue[0]
        const guidance = rh.getActiveGuidanceByLauncher(game, id)
        if (!guidance || guidance.launchedTurn !== game.turn - 1) { game.rhResolutionQueue.shift(); continue }
        const launcher = game.aircraft.find(a => a.id === id)
        if (!launcher) { cancelRhGuidance(game, guidance.id, "launcher_unavailable"); game.rhResolutionQueue.shift(); continue }
        const precheck = rh.validateRhResolution(game, guidance)
        if (!precheck.valid && ["launcher_unavailable", "target_unavailable"].includes(precheck.reason)) {
            cancelRhGuidance(game, guidance.id, precheck.reason); game.rhResolutionQueue.shift(); continue
        }
        game.currentAircraftId = id; game.active = launcher.owner; return
    }
    beginRhLaunchPhase(game)
}
function beginRhResolutionPhase(game) {
    setPhase(game, "rh_resolution"); game.currentAircraftId = null; game.active = null
    const eligible = new Set(game.rhGuidance.filter(g => g.status === "guiding" && g.launchedTurn === game.turn - 1).map(g => g.launcherId))
    game.rhResolutionQueue = game.initiativeOrder.filter(id => eligible.has(id))
    for (const guidance of [...game.rhGuidance]) {
        if (guidance.status !== "guiding") continue
        // ① 本回合该判、但发射机不在行动顺序里（被击落/离场）—— 规则 14.2(6) 自动解除
        if (guidance.launchedTurn === game.turn - 1 && !game.rhResolutionQueue.includes(guidance.launcherId)) {
            cancelRhGuidance(game, guidance.id, "launcher_unavailable")
            continue
        }
        // ② ★ 过期导引兜底：RH 只存在一回合（规则 14.2：发射的**下一个回合**判定）。
        //    launchedTurn <= 当前回合-2 的既进不了判定队列（上面只挑 turn-1），
        //    也躲过了旧版那句只匹配 turn-1 的清理 —— 会永远挂着，
        //    让那架飞机永远 already_guiding、永远不能攻击 ✗
        //    正常流程每回合都跑判定阶段，掉不进这个空档；
        //    但只要有一回合被跳过（剧本结束、异常、存档恢复）就会漏，所以必须兜住 ✓
        if (guidance.launchedTurn < game.turn - 1) {
            game.log.push(`RH导弹 ${guidance.id} 超过判定回合（发射于第 ${guidance.launchedTurn} 回合，现已第 ${game.turn} 回合），自动解除。`)
            cancelRhGuidance(game, guidance.id, "expired")
        }
    }
    advanceRhResolutionQueue(game)
}
// 剧本 20：「美军麻雀3 RH导弹在发射后，如未击中目标，
//          则选择前方另一在射程范围内目标进行额外的 1 次命中判定。」
//
// 补判用的是**同一枚导弹**，所以这里不能走 validateRhLaunch ——
// 那一刻本机还在导引中，那个校验会以 already_guiding 拒掉。
// 直接按几何挑：前方 + 高度差合格 + 射程内有标准值。
function sparrow3AlternativeTarget(game, guidance, excludeId) {
    const launcher = byId(game, guidance.launcherId)
    for (const other of game.aircraft) {
        if (other.id === excludeId || other.owner === launcher.owner) continue
        if (other.status !== "normal" || other.exited || other.crashed || !other.position) continue
        const g = rh.getRhGeometry(game, launcher.id, other.id)
        if (!g || !g.targetAspectFromAttacker || g.targetAspectFromAttacker !== "front") continue
        if (!combat.validateRhGeometry(g.range, g.altitudeDifference)) continue
        const threshold = combat.getRhThreshold(guidance.missileFamily, g.range)
        if (!Number.isInteger(threshold)) continue
        return { target: other, threshold, geometry: g }
    }
    return null
}

function resolveRhGuidance(game, guidanceId, fixedDice) {
    const guidance = game.rhGuidance.find(g => g.id === guidanceId && g.status === "guiding")
    if (!guidance) throw new RangeError("Unknown active RH guidance")
    const check = rh.validateRhResolution(game, guidance)
    if (!check.valid) { cancelRhGuidance(game, guidance.id, check.reason); return { result: "cancelled", reason: check.reason } }
    const dice = fixedDice || [random(6, game) + 1, random(6, game) + 1]
    const roll = dice[0] + dice[1], result = rh.resolveRhRoll(check.threshold, roll)
    const target = byId(game, guidance.targetId)
    if (result === "destroyed") { target.status = "destroyed"; target.damageState = "damaged"; target.readyForAttack = false; target.readyForGunAttack = false }
    // 麻雀3 补判：这枚没打中，换一个前方射程内的目标再判一次
    let extra = null
    if (result !== "destroyed" && game.scenarioConfig?.combatRules?.sparrow3Reroll === true) {
        const alternative = sparrow3AlternativeTarget(game, guidance, target.id)
        if (alternative) {
            const extraDice = [random(6, game) + 1, random(6, game) + 1]
            const extraRoll = extraDice[0] + extraDice[1]
            const extraResult = rh.resolveRhRoll(alternative.threshold, extraRoll)
            if (extraResult === "destroyed") {
                alternative.target.status = "destroyed"; alternative.target.damageState = "damaged"
                alternative.target.readyForAttack = false; alternative.target.readyForGunAttack = false
            }
            extra = { dice: extraDice, roll: extraRoll, threshold: alternative.threshold,
                result: extraResult, targetId: alternative.target.id }
            game.log.push(`麻雀3 补判：改打 ${alternative.target.name.zh} #${alternative.target.id + 1}，2D6=${extraDice[0]}+${extraDice[1]}=${extraRoll}/${alternative.threshold}，${extraResult === "destroyed" ? "击落" : "未命中"}。`)
        }
    }
    archiveGuidance(game, { ...guidance, status: result === "destroyed" ? "hit" : "missed", endedTurn: game.turn, reason: null, sparrow3Extra: extra })
    clear_undo(game)
    game.log.push(`RH导弹 ${guidance.id} 判定：距离${check.geometry.range}，2D6=${dice[0]}+${dice[1]}=${roll}/标准值${check.threshold}，${result === "destroyed" ? "命中并击落目标" : "未命中"}。`)
    return { dice, roll, result, threshold: check.threshold, geometry: check.geometry, sparrow3Extra: extra }
}
function advanceRhLaunchQueue(game) {
    while (game.rhLaunchQueue.length) {
        const id = game.rhLaunchQueue[0], launcher = byId(game, id)
        game.currentAircraftId = id; game.active = launcher.owner
        if (rh.isAircraftGuiding(game, id) || rh.getLegalRhTargets(game, id).length ||
            (game.optionalRadarRules && radar.getRadarLockByLocker(game, id)) ||
            (game.optionalRadarRules && radar.getLegalRadarTargets(game, id).length)) return
        game.rhLaunchQueue.shift()
    }
    endTurn(game)
}
function beginRhLaunchPhase(game) {
    setPhase(game, "rh_launch"); game.currentAircraftId = null; game.active = null
    game.rhLaunchQueue = [...game.initiativeOrder]
    advanceRhLaunchQueue(game)
}
// 剧本级的开火限制。书里这三条都是硬约束，不是建议：
//   剧本 14「美军玩家只有在地图 C 才能主动使用导弹」
//   剧本 17「J-8II 各装备 2 枚 PL8，禁止任何武装开火」
//   剧本 6 「巴基斯坦方空空导弹基准值 -2」
function scenarioCombatRules(game) {
    return game.scenarioConfig?.combatRules || {}
}

function unitMapIndex(game, unit) {
    if (!unit?.position) return 0
    // 注意别名：本文件里 map-geometry 是 geometry，直接写 logicalToPaperHex 会 ReferenceError
    const paper = geometry.logicalToPaperHex(unit.position)
    return Number.isInteger(paper?.mapIndex) ? paper.mapIndex : 0
}

// 剧本 12：「发射导弹时需要进行故障判定。对每枚导弹发射时，掷出 1 个骰子，
//          如果为 6，那么该导弹失效，移除游戏。如果是其他点数，那么该导弹正常使用。」
// 失效是**发射时**就确定的，所以借用一次就没了 —— 不返给发射方。
function rollMissileMalfunction(game, attacker) {
    const face = scenarioCombatRules(game).missileMalfunction
    if (!Number.isInteger(face)) return { malfunctioned: false, dice: null }
    const dice = random(6, game) + 1
    if (dice !== face) return { malfunctioned: false, dice }
    game.log.push(`${attacker.owner} ${attacker.name.zh}的导弹故障判定 1D6=${dice} —— 导弹失效，移除游戏。`)
    return { malfunctioned: true, dice }
}

// 剧本 8：「攻击此飞机（轰炸机）时判定骰点 -1」
function targetDefenseModifier(game, target) {
    const value = scenarioCombatRules(game).bomberDefenseModifier
    if (!Number.isInteger(value)) return 0
    return target?.damageState === "misbombed" ? value : 0
}

function assertMayFire(game, attacker, kind) {
    // 剧本 8：「在剧本开始后执行最初的攻击时，印度方将其公开」
    if (canRevealBombers(game, attacker)) revealBombers(game, attacker.scenarioSide)
    const rules = scenarioCombatRules(game)
    if (Array.isArray(rules.noFiring) && rules.noFiring.includes(attacker.scenarioSide))
        throw new RangeError("本剧本禁止该方开火")
    // 剧本 20「中国空军不得首先开火」—— 对方先动手之前不能打
    if (Array.isArray(rules.noFirstFire) && rules.noFirstFire.includes(attacker.scenarioSide)) {
        const enemyHasFired = game.aircraft.some(other => other.owner !== attacker.owner && other.attackUsedThisTurn)
            || (game.flags.firstShotBy || null) !== null && game.flags.firstShotBy !== attacker.scenarioSide
        if (!enemyHasFired) throw new RangeError("本剧本该方不得首先开火")
    }
    if (kind !== "gun" && Array.isArray(rules.missileMapsOnly) && rules.missileMapsOnly.length) {
        // 剧本 14：「如果利比亚先向美机开火，那么美军就解除了导弹使用限制。」
        const lifted = rules.missileBanLiftedBy && game.flags.firstShotBy === rules.missileBanLiftedBy
        if (!lifted && !rules.missileMapsOnly.includes(unitMapIndex(game, attacker)))
            throw new RangeError("本剧本该地图不能发射导弹")
    }
}

// 「基准值 -2」这类修正按发射方阵营算，加在判定骰点上。
function scenarioRollModifier(game, attacker, kind) {
    const table = scenarioCombatRules(game).rollModifier || {}
    const value = table[attacker.scenarioSide]?.[kind]
    return Number.isInteger(value) ? value : 0
}

function fireRh(game, launcherId, targetId) {
    assertMayFire(game, byId(game, launcherId), "rh")
    const made = rh.createRhGuidance(game, launcherId, targetId)
    if (!made.valid) throw new RangeError("Illegal RH launch: " + made.reason)
    const launcher = byId(game, launcherId), target = byId(game, targetId)
    launcher.ammo.rh = Math.max(0, launcher.ammo.rh - 1)
    const malfunction = rollMissileMalfunction(game, launcher)
    if (malfunction.malfunctioned) {
        launcher.attackUsedThisTurn = true; launcher.attackTypeUsed = "rh"
        if (!game.flags.firstShotBy) game.flags.firstShotBy = launcher.scenarioSide
        return null
    }
    launcher.attackUsedThisTurn = true; launcher.attackTypeUsed = "rh"
    game.rhGuidance.push(made.guidance); game.nextRhGuidanceId++

    // 规则 14.2(2)：发射 RH 的飞机把**与自己番号相同的锁定标记**放在目标上。
    // 规则 15.1 明说「**基本规则**的 RH 发射阶段是**自动锁定成功**」——
    // 所以这一步和可选规则无关，发射成功就必须放标记 ✓
    // （可选规则下 attemptRadarLock 已经放过了，这里不重复建 ✗）
    if (!radar.getRadarLockByLocker(game, launcherId)) {
        game.radarLocks.push(radar.createRadarLock(game, launcherId, targetId))
        game.nextRadarLockId++
    }

    game.log.push(`${launcher.owner} ${launcher.name.zh}向${target.owner} ${target.name.zh}发射RH导弹（${made.guidance.missileFamily}），锁定标记#${launcherId + 1}已放置，开始导引；剩余RH ${launcher.ammo.rh}。`)
    // ★ 投了骰就要清撤销栈。
    //   上面 rollMissileMalfunction 已经掷过导弹故障判定，所以这里必须清 ——
    //   否则玩家可以发射后撤销、再发射，等于**重掷导弹故障** ✗
    //   fireGun / fireHs / attemptRadarLock / resolveRhGuidance 都有这一句，
    //   只有 fireRh 漏了 —— 是五个投骰动作里唯一的例外 ✓
    clear_undo(game)
    return made.guidance
}
function attemptRadarLock(game, lockerId, targetId, fixedDice) {
    const check = radar.validateRadarLockAttempt(game, lockerId, targetId)
    if (!check.valid) throw new RangeError("Illegal radar lock: " + check.reason)
    const locker = byId(game, lockerId), target = byId(game, targetId)
    const dice = fixedDice || [random(6, game) + 1, random(6, game) + 1]
    const roll = dice[0] + dice[1], result = radar.resolveRadarRoll(check.radar.modified, roll)
    locker.radarAttemptedThisTurn = true
    if (result === "locked") { const lock = radar.createRadarLock(game, lockerId, targetId); game.radarLocks.push(lock); game.nextRadarLockId++ }
    clear_undo(game)
    game.log.push(`${locker.owner} ${locker.name.zh}尝试雷达锁定${target.owner} ${target.name.zh}：2D6=${dice[0]}+${dice[1]}=${roll}/修正雷达值${check.radar.modified}，${result === "locked" ? "锁定成功" : "锁定失败"}。`)
    return { dice, roll, result, radar: check.radar }
}
function clearRadarLock(game, lockerId, reason = "player_released") {
    const lock = radar.getRadarLockByLocker(game, lockerId)
    if (!lock) return false
    game.radarLocks = game.radarLocks.filter(item => item.id !== lock.id)
    game.radarLockHistory.push({ ...lock, status: "cleared", clearedTurn: game.turn, reason })
    // 措辞要区分两种情况 —— 日志里原来一律写"主动解除"，
    // 可判断定后自动取下标记时也走这里，读起来像玩家自己撤了 ✗
    const how = reason === "player_released" ? "主动解除雷达锁定。"
        : reason === "rh_resolved" ? "的RH导弹已判定，按规则 14.2(6) 取下锁定标记。"
        : reason === "rh_cancelled" ? "的RH导引中止，取下了锁定标记。"
        : "的雷达锁定解除（" + reason + "）。"
    game.log.push(`${byId(game, lockerId).owner} #${lockerId + 1}${how}`)
    return true
}
function finishGunWindow(game, unit) {
    unit.readyForAttack = false; unit.readyForGunAttack = false; game.pendingAttack = null
    game.movementQueue.shift(); game.currentAircraftId = null; game.active = null
    setPhase(game, "move_aircraft"); beginUnitMovement(game)
}
function random(range, game) {
    game.seed = (game.seed * 200105) % 34359738337
    return game.seed % range
}
function clear_undo(game) {
    game.undo = []; game.rollback = []; game.rollback_state = []
    game.flags.seal_undo_at = game.log.length
}
function fireGun(game, attackerId, targetId, fixedDice) {
    assertMayFire(game, byId(game, attackerId), "gun")
    const check = gun.validateGunAttack(game, attackerId, targetId)
    if (!check.valid) throw new RangeError("Illegal gun attack: " + check.reason)
    const attacker = byId(game, attackerId), target = byId(game, targetId)
    const dice = fixedDice || [random(6, game) + 1, random(6, game) + 1]
    if (!Array.isArray(dice) || dice.length !== 2 || !dice.every(n => Number.isInteger(n) && n >= 1 && n <= 6))
        throw new RangeError("Gun dice must be two values from 1 to 6")
    const rawRoll = dice[0] + dice[1]
    const radarModifier = game.optionalRadarRules && radar.hasOwnRadarLock(game, attacker.id, target.id) ? -1 : 0
    // 剧本 11/18：王牌开火 -1，打王牌 +1（两者可以同时成立）
    const aceModifier = aceAttackModifier(game, attacker) + aceTargetModifier(game, target)
    const roll = rawRoll + radarModifier + aceModifier
    const result = gun.resolveGunDamage(check.threshold, roll, target.status)
    attacker.ammo.gun = Math.max(0, attacker.ammo.gun - 1); attacker.gunAmmo = attacker.ammo.gun
    attacker.attackUsedThisTurn = true; attacker.attackTypeUsed = "gun"; attacker.gunUsedThisTurn = true
    if (!game.flags.firstShotBy) game.flags.firstShotBy = attacker.scenarioSide
    if (result === "damaged") { target.status = "damaged"; target.damageState = "damaged" }
    if (result === "destroyed") { target.status = "destroyed"; target.damageState = "damaged"; target.readyForGunAttack = false }
    cleanupRadarLocks(game)
    clear_undo(game)
    const aspect = { front: "前方", rear_side: "后方侧面", rear: "后方" }[check.geometry.aspect]
    const outcome = { miss: "未命中", damaged: "损伤", destroyed: "击落" }[result]
    game.log.push(`${attacker.owner} ${attacker.name.zh}${attacker.isAce ? "（王牌）" : ""}向${target.owner} ${target.name.zh}${target.isAce ? "（王牌）" : ""}发动航炮攻击：距离${check.geometry.range}，${aspect}，${check.gunClass}级航炮，2D6=${dice[0]}+${dice[1]}=${rawRoll}${radarModifier ? "，自身雷达锁定修正-1" : ""}/有效值${roll}/标准值${check.threshold}，${outcome}；剩余弹药${attacker.ammo.gun}。`)
    return { dice, rawRoll, radarModifier, roll, result, threshold: check.threshold, geometry: check.geometry }
}
function getAvailableAttackWeapons(game, attackerId) {
    const result = []
    if (gun.getLegalGunTargets(game, attackerId).length) result.push("gun")
    if (hs.getLegalHsTargets(game, attackerId).length) result.push("hs")
    return result
}
function fireHs(game, attackerId, targetId, fixedDice) {
    assertMayFire(game, byId(game, attackerId), "hs")
    const check = hs.validateHsAttack(game, attackerId, targetId)
    if (!check.valid) throw new RangeError("Illegal HS attack: " + check.reason)
    const attacker = byId(game, attackerId), target = byId(game, targetId)
    const dice = fixedDice || [random(6, game) + 1, random(6, game) + 1]
    if (!Array.isArray(dice) || dice.length !== 2 || !dice.every(n => Number.isInteger(n) && n >= 1 && n <= 6))
        throw new RangeError("HS dice must be two values from 1 to 6")
    const malfunction = rollMissileMalfunction(game, attacker)
    const scenarioModifier = scenarioRollModifier(game, attacker, "hs")
    const allAspectPenalty = Number.isInteger(check.allAspectPenalty) ? check.allAspectPenalty : 0
    const defenseModifier = targetDefenseModifier(game, target)
    // 剧本 11/18：「成为 HS 导弹…攻击目标时，对手的骰点 +1」
    const aceModifier = aceAttackModifier(game, attacker) + aceTargetModifier(game, target)
    const roll = malfunction.malfunctioned ? -Infinity
        : dice[0] + dice[1] + scenarioModifier + allAspectPenalty + defenseModifier + aceModifier
    const result = combat.resolveMissileRoll(check.threshold, roll)
    attacker.ammo.hs = Math.max(0, attacker.ammo.hs - 1)
    attacker.attackUsedThisTurn = true; attacker.attackTypeUsed = "hs"
    if (!game.flags.firstShotBy) game.flags.firstShotBy = attacker.scenarioSide
    if (result === "destroyed") { target.status = "destroyed"; target.damageState = "damaged"; target.readyForAttack = false; target.readyForGunAttack = false }
    cleanupRadarLocks(game)
    clear_undo(game)
    game.log.push(`${attacker.owner} ${attacker.name.zh}向${target.owner} ${target.name.zh}发射HS导弹（${check.family}${allAspectPenalty ? "，非后方发射+3" : ""}）：射程${check.geometry.range}，高度差${check.geometry.altitudeDifference}，目标在前方/攻击机在目标后方，2D6=${dice[0]}+${dice[1]}=${roll}/标准值${check.threshold}，${result === "destroyed" ? "命中并击落" : "未命中"}；剩余HS ${attacker.ammo.hs}。`)
    return { dice, roll, scenarioModifier, allAspectPenalty, result, threshold: check.threshold, geometry: check.geometry, family: check.family }
}
function calculateScenarioScore(game) {
    const scoring = game.scenarioConfig?.scoring || { destroyed: 3, damaged: 1 }
    // 剧本书里很多剧本是**双方分值不同**的，例如「伊朗一方每击落 1 架敌机得 4 分，
    // 沙特一方得 2 分」。scoring.perSide 按得分方覆盖，缺省回落到对称值。
    const valueFor = (awardedTo, status) => {
        const per = scoring.perSide?.[awardedTo]
        const table = per ? { destroyed: per.destroyed ?? scoring.destroyed, damaged: per.damaged ?? scoring.damaged } : scoring
        return status === "destroyed" ? table.destroyed : status === "damaged" ? table.damaged : 0
    }
    const scores = { player1: 0, player2: 0 }, breakdown = []
    for (const unit of game.aircraft) {
        const awardedTo = unit.owner === game.player1Role ? "player2" : "player1"
        const value = valueFor(awardedTo, unit.status)
        scores[awardedTo] += value
        breakdown.push({ aircraftId: unit.id, owner: unit.owner, aircraftTypeId: unit.aircraftTypeId,
            status: unit.status, points: value, awardedTo })
    }
    // 脱离分：从地图上飞出去也是得分手段。
    //
    // 剧本 9「安哥拉方 MiG-17 轰炸武装从地图 A 的左侧移出，每 1 架获得 2 分」
    // 剧本 11「无损伤的 J-6 从地图 C 方向每脱出 1 架得 5 分，损伤状态的得 3 分」
    // 这类分数按「哪一方 + 哪个机型 + 从哪张图的哪条边出去」来定，
    // 归不到 destroyed / damaged 那两项里，所以单列一张表。
    const config = game.scenarioConfig
    for (const rule of config?.exitScoring || []) {
        const role = config.roles?.[rule.side]
        if (!role) continue
        for (const unit of game.aircraft) {
            if (unit.owner !== role) continue
            // 两个字段取或：commitPlan 现在会一起写，但老存档里 extend 系列的脱离只写了 status
            if (!(unit.exited || unit.status === "exited") || unit.crashed || unit.status === "destroyed") continue
            // 剧本 9 / 剧本 6：只有**轰炸武装状态**的飞机飞出去才算分。规则原文是
            // 「安哥拉方宣告了扔掉轰炸武装后，无法从地图A左侧离开地图来得分了」
            // —— 原来这条没判，扔掉炸弹照样拿 2 分、照样能凑"2 机脱离速胜" ✗
            if (rule.bombing && !(unit.damageState === "misbombed" && unit.bombsDropped !== true)) continue
            if (rule.aircraftType && unit.aircraftTypeId !== rule.aircraftType) continue
            const info = scenarioFramework.exitInfo(unit.exitEvent)
            if (!info) continue
            if (rule.mapIndex !== undefined && info.mapIndex !== rule.mapIndex) continue
            if (rule.edge && info.edge !== rule.edge) continue
            // 危险：单位飞出去之后 status 被改成 "exited"，
            // 损伤与否只能看 damageState（commitPlan 保留了这个字段）
            const hurt = unit.damageState === "damaged"
            const points = hurt ? (rule.damaged ?? 0) : (rule.undamaged ?? 0)
            if (!points) continue
            scores[rule.side] += points
            breakdown.push({ aircraftId: unit.id, owner: unit.owner, aircraftTypeId: unit.aircraftTypeId,
                status: "exited", points, awardedTo: rule.side,
                exit: { mapIndex: info.mapIndex, edge: info.edge, damaged: hurt },
                note: rule.note || null })
        }
    }
    // 末回合之后的掷骰计分（剧本 11）。骰子只在 finishScenario 里掷一次，
    // 结果记在 game.endOfGameRolls 上 —— 这里只负责把已经掷出来的分数算进去。
    for (const rolled of game.endOfGameRolls || []) {
        scores[rolled.awardedTo] += rolled.points
        breakdown.push({ aircraftId: rolled.aircraftId, owner: rolled.owner, aircraftTypeId: rolled.aircraftTypeId,
            status: "fuel_out", points: rolled.points, awardedTo: rolled.awardedTo, note: rolled.note || null })
    }
    return { scores, breakdown }
}
// 剧本 11 金门：「最后回合结束后留在地图上的 J-6 每一架掷出 1 个骰子，
// 点数 1 或者 2 的话台湾地区武装得 2 分。这表示飞机油料耗尽坠毁。」
//
// ★ 只能在**结算的那一刻**掷，不能放进 calculateScenarioScore ——
//   那个函数也被实时比分用（newView -> calculateScenarioScore），
//   每渲染一次视图就掷一轮骰子，game.seed 会被推着乱跑，
//   同一局前后两次读到的比分都不一样。
function applyEndOfGameRolls(game) {
    if (game.endOfGameRolls) return
    const list = game.scenarioConfig?.endOfGameRolls
    if (!Array.isArray(list) || !list.length) { game.endOfGameRolls = []; return }
    const results = []
    for (const rule of list) {
        const role = game.scenarioConfig.roles?.[rule.side]
        if (!role) continue
        for (const unit of game.aircraft) {
            if (unit.owner !== role) continue
            if (rule.aircraftType && unit.aircraftTypeId !== rule.aircraftType) continue
            // 「留在地图上」= 没被击落、没坠毁、没脱离
            if (unit.status === "destroyed" || unit.crashed || unit.exited || unit.status === "exited" || !unit.position) continue
            const roll = random(6, game) + 1
            if (roll > rule.successAtMost) continue
            const awardRole = game.scenarioConfig.roles[rule.awardTo]
            const awardName = (awardRole && game.factions[awardRole]) || rule.awardTo
            results.push({ aircraftId: unit.id, owner: unit.owner, aircraftTypeId: unit.aircraftTypeId,
                roll, points: rule.points, awardedTo: rule.awardTo,
                note: (rule.note || "") + "：掷出 " + roll + " 点" })
            game.log.push(game.factions[unit.owner] + " " + unit.name.zh + " #" + (unit.id + 1) +
                " 末回合后仍留在地图上，掷出 " + roll + " 点（油尽坠毁），" + awardName + " 得 " + rule.points + " 分。")
        }
    }
    game.endOfGameRolls = results
}
function checkScenarioEnd(game) {
    return !!game.scenarioConfig && game.turn >= game.turnLimit && game.phase === "end_turn"
}
function finishScenario(game, predetermined = null) {
    // 先掷末回合后的骰子（会写进 game.log），再算分 —— 顺序反了这笔分进不去
    applyEndOfGameRolls(game)
    const score = calculateScenarioScore(game)
    game.scores = score.scores; game.scoreBreakdown = score.breakdown
    const evaluated = predetermined || scenarioFramework.evaluateVictory(game, { atEnd: true })
    if (evaluated) { game.result = evaluated.result; game.victory = evaluated.message || (evaluated.result === "draw" ? "平局" : game.factions[game[evaluated.result + "Role"]] + "获胜") }
    else {
        game.result = score.scores.player1 === score.scores.player2 ? "draw" : score.scores.player1 > score.scores.player2 ? "player1" : "player2"
        game.victory = game.result === "draw" ? "平局" : (game.result === "player1" ? game.factions[game.player1Role] : game.factions[game.player2Role]) + "获胜"
    }
    game.log.push(`最终比分：${game.factions[game.player1Role]} ${score.scores.player1} : ${score.scores.player2} ${game.factions[game.player2Role]}。`)
    game.log.push(game.victory + "。")
    setPhase(game, "game_over"); game.active = "None"; game.currentAircraftId = null
    game.pendingFlightPlan = null; game.pendingSelections = null
    return game
}
function checkImmediateScenarioVictory(game) {
    if (!game.scenarioConfig?.victory?.timing?.includes("immediate")) return false
    const result = scenarioFramework.evaluateVictory(game, { includeFallback: false })
    if (!result) return false
    finishScenario(game, result); return true
}
function endTurn(game) {
    setPhase(game, "end_turn"); game.log.push(`回合 ${game.turn} 结束。`)
    game.initiativeOrder = []; game.stateSelectionQueue = []; game.movementQueue = []
    game.currentAircraftId = null; game.pendingFlightPlan = null; game.pendingSelections = null
    if (checkScenarioEnd(game)) { finishScenario(game); return }
    game.turn++; beginTurn(game)
}
// 逻辑坐标 -> 纸面格号。越界（飞出地图）返回 null 而不是抛错。
// 格号统一带图号，形如 A0118。
//
// 规则 3.1 是三张相同的地图，各自从 0101 编到 2918 —— 光看 "0118" 分不清是哪张图。
// 剧本原文也是这么说的（「地图C的右侧格子（XX18列）」「地图A的左侧（格子00XX列）」），
// 所以凡是报给玩家的格号都要带上图号。
// mapCount 可选：传了就顺带挡住"越出棋盘上界"的坐标。
//
// logicalToPaperHex 是按行数推算图号的，来者不拒 —— 棋盘只有 3 张，
// 它照样能把第 4 张推出来，于是报给玩家一个根本不存在的「D1505」。
// 棋盘是竖着拼的，超出总行数的落点一律算棋盘外。
function paperHexOf(position, mapCount) {
    if (!position) return null
    try {
        const paper = geometry.logicalToPaperHex(position)
        if (Number.isInteger(mapCount) && mapCount >= 1 && paper.mapIndex >= mapCount) return null
        const mapId = String.fromCharCode(65 + paper.mapIndex)
        return mapId + paper.code
    } catch (error) { return null }
}
// 只要格号、不要图号的地方用它（目前没有调用方，留着给需要定位到具体 DOM 格的场景）
function paperCodeOf(position) {
    if (!position) return null
    try { return geometry.logicalToPaperHex(position).code } catch (error) { return null }
}
function allPaperHexes() {
    const result = []
    for (let column = 1; column <= data.map_spec.columns; column++)
        for (let row = 1; row <= data.map_spec.rows_per_map; row++)
            result.push(geometry.formatPaperHex(column, row))
    return result
}
const MAP_A_HEXES = allPaperHexes()
function deploymentHexes(game, unit) {
    if (game.scenarioConfig?.forces) return scenarioFramework.deploymentHexes(game, unit)
    return [...MAP_A_HEXES]
}
function beginDeploymentUnit(game) {
    while (game.deploymentQueue.length && byId(game, game.deploymentQueue[0]).deployed) game.deploymentQueue.shift()
    if (!game.deploymentQueue.length) {
        game.currentAircraftId = null; game.active = null
        const resume = game.deploymentReturnPhase; game.deploymentReturnPhase = null
        if (resume === "begin_turn" || game.scenarioConfig) beginTurn(game)
        return
    }
    const unit = byId(game, game.deploymentQueue[0])
    game.currentAircraftId = unit.id; game.active = unit.owner; game.pendingDeploymentHex = null
    setPhase(game, "deploy_hex")
}
function newScenarioSetup(seed, scenario, options) {
    // 先 clone 再改：剧本选项（换机型、去机炮）要同时影响
    // scenarioConfig 和 buildRoster 看到的那份数据，
    // 改原始对象会污染 module 级缓存，改 clone 又喂不到 buildRoster。
    const config = clone(scenarioData.getScenario(scenario))
    if (!config) throw new RangeError("Unknown formal scenario: " + scenario)
    const game = { seed: Number.isFinite(seed) ? seed : 0, scenario: config.name,
        // 不要再 clone 一次：applyScenarioOptions 改的是 scenarioConfig，
        // 而 buildRoster 拿的是外层 config —— 两份各自克隆的话，
        // 换机型、去机炮只改到一份，roster 完全看不到。
        scenarioId: config.id, scenarioConfig: config, options: copy_options(options),
        log: [], undo: [], rollback: [], rollback_state: [], state: "deploy_hex", phase: "deploy_hex",
        active: null, result: null, victory: null, flags: {}, turn: 1, roles: [...ROLES],
        player1Role: config.roles.player1, player2Role: config.roles.player2,
        factions: { [config.roles.player1]: config.sides.player1.faction, [config.roles.player2]: config.sides.player2.faction },
        turnLimit: config.turnLimit, mapCount: config.maps.length, boundaryRule: config.boundaryRules.default,
        boardExtension: 0,
        aircraft: [], initiativeOrder: [], stateSelectionQueue: [], movementQueue: [],
        deploymentQueue: [], deploymentReturnPhase: "begin_turn", currentAircraftId: null, pendingDeploymentHex: null,
        pendingFlightPlan: null, pendingSelections: null, pendingAttack: null, optionalRadarRules: options?.optionalRadarRules === true,
        rhGuidance: [], rhHistory: [], nextRhGuidanceId: 1, rhResolutionQueue: [], rhLaunchQueue: [],
        radarLocks: [], radarLockHistory: [], nextRadarLockId: 1,
        scores: { player1: 0, player2: 0 }, scoreBreakdown: [] }
    // 剧本可选规则要在建队**之前**应用 —— 换机型、去机炮都会影响 roster
    applyScenarioOptions(game, options)
    const roster = scenarioFramework.buildRoster(config, range => random(range, game), makeUnit)
    // 注意 null：条件增援建队时 entryTurn 是 null，而 null <= 1 在 JS 里是 true，
// 直接比大小会让它们第 1 回合就排队。显式判空。
        game.aircraft = roster.units
        // 剧本 8：「到轰炸机公开为止，印度方**全部**的单位都受到轰炸机的限制，移动力 -1」
        // 所以开局压的是整队，不是只有那两架。
        for (const side of (config.hiddenBombers || [])) {
            for (const unit of game.aircraft.filter(u => u.scenarioSide === side)) {
                if (unit.status !== "damaged") unit.damageState = "misbombed"
                unit.bomber = true
            }
        }
        game.flags.bombersRevealed = {}
        // 部署顺序。
        //
        // 书里有 5 个剧本写了「某方**先**初设」：
        //   剧本 8「巴基斯坦方在**先初设的**印度方…高度上下 10 层内登场」
        //   剧本 9「安哥拉方先行配置」           （默认就是它先）
        //   剧本 12「台湾地区武装先进行初设」
        //   剧本 13「巴基斯坦空军先进行初设」
        //   剧本 15「厄立特里亚空军先进行初设」
        // 先摆的不只是仪式感 —— 剧本 8 巴方的高度选项是**照着印方算出来的**，
        // 如果印方后摆，玩家先看到一组不存在的数字。
        // （高度本身在 buildRoster 阶段就按 order 解过了，这里管的是 UI 的摆子次序。）
        const deployFirst = config.deployFirst || null
        const due = game.aircraft.filter(unit => Number.isInteger(unit.entryTurn) && unit.entryTurn <= 1)
        if (deployFirst) {
            due.sort((a, b) => {
                const rank = unit => unit.scenarioSide === deployFirst ? 0 : 1
                return rank(a) - rank(b)
            })
        }
        game.deploymentQueue = due.map(unit => unit.id)
    for (const entry of roster.altitudeLog) {
        const unit = byId(game, entry.aircraftId)
        game.log.push(`${game.factions[unit.owner]} ${unit.name.zh} #${unit.id + 1}初始高度：${entry.altitude}。`)
    }
    beginDeploymentUnit(game); return game
}
function newKoreaSetup(seed, options) { return newScenarioSetup(seed, KOREA_SCENARIO_ID, options) }
function newSetup(seed, scenario, options) {
    if (scenarioData.getScenario(scenario)) return newScenarioSetup(seed, scenario, options)
    const game = { seed: Number.isFinite(seed) ? seed : 0,
        scenario: scenario === DEVELOPMENT_SCENARIO ? scenario : DEVELOPMENT_SCENARIO,
        options: copy_options(options), log: [], undo: [], rollback: [], rollback_state: [],
        state: "determine_order", phase: "determine_order", active: null,
        result: null, victory: null, flags: {}, turn: 1, roles: [...ROLES],
        mapCount: 3, boundaryRule: "forbidden", boardExtension: 0,
        aircraft: [makeUnit(0, "Blue", "f-86", "1510", 10, 3), makeUnit(1, "Red", "su-27", "1517", 12, 0)],
        initiativeOrder: [], stateSelectionQueue: [], movementQueue: [],
        currentAircraftId: null, pendingFlightPlan: null, pendingSelections: null, pendingAttack: null,
        optionalRadarRules: options?.optionalRadarRules === true, rhGuidance: [], rhHistory: [], nextRhGuidanceId: 1,
        rhResolutionQueue: [], rhLaunchQueue: [], radarLocks: [], radarLockHistory: [], nextRadarLockId: 1 }
    beginTurn(game); return game
}
function add(actions, name, values) {
    if (Array.isArray(values)) { if (values.length) actions[name] = [...new Set(values)] }
    else actions[name] = 1
}
// 轰炸武装能不能扔、什么时候能扔，各剧本不一样：
//   剧本 2「美军玩家随时可以解除轰炸状态…但如果要解除，必须二机同时进行」
//   剧本 6「第 2 回合开始，各个飞机单位可以解除轰炸武装」
//   剧本 9「安哥拉方可以在遭到最初攻击的之后任意回合的回合开始时将轰炸武装扔掉」
//   剧本 8 没写 -> 不能扔
function bomberRulesOf(game) {
    return game.scenarioConfig?.bomberRules || { canDrop: false }
}

function canDropBombs(game, unit) {
    const rules = bomberRulesOf(game)
    if (rules.canDrop !== true) return false
    if (unit.damageState !== "misbombed" || unit.bombsDropped) return false
    if (Number.isInteger(rules.fromTurn) && game.turn < rules.fromTurn) return false
    if (rules.afterFirstHit === true) {
        const own = game.aircraft.filter(other => other.owner === unit.owner)
        if (!own.some(other => other.status === "destroyed")) return false
    }
    return game.phase === "choose_flight_state"
}

function dropBombs(game, unit) {
    const rules = bomberRulesOf(game)
    const targets = rules.together === true
        ? game.aircraft.filter(other => other.owner === unit.owner && other.damageState === "misbombed" && !other.bombsDropped)
        : [unit]
    for (const target of targets) {
        // 已经受损的保持受损 —— 扔炸弹治不好损伤
        target.damageState = target.status === "damaged" ? "damaged" : "normal"
        target.bomber = false; target.bombsDropped = true; target.bombsDroppedThisTurn = true
    }
    game.log.push(`${game.factions[unit.owner]} ${unit.name.zh} #${unit.id + 1}${targets.length > 1 ? "等 " + targets.length + " 机" : ""}扔掉炸弹，解除轰炸武装。`)
}

function legalActions(game, player) {
    if (player !== game.active || !ROLES.includes(player) || game.currentAircraftId === null) return null
    const unit = byId(game, game.currentAircraftId); if (unit.owner !== player) return null
    const actions = {}
    if (game.phase === "deploy_hex") {
        add(actions, "deploy_hex", deploymentHexes(game, unit))
        if (canDeclareAce(game, unit)) add(actions, "declare_ace", 1)
        if (canTakeUpgrade(game, unit)) add(actions, "take_upgrade", 1)
    } else if (canRevealBombers(game, unit)) {
        // 公开轰炸机不挑阶段，随时可以 —— 书：「在印度方希望的时间点」
        add(actions, "reveal_bombers", 1)
    }
    else if (game.phase === "deploy_altitude") {
        // 「2 机都在同一高度登场」（剧本 8 巴方、剧本 6 埃塞 F-5E）：
        // 同一编队的第一架选完，后面的只能跟着选同一个值。
        const locked = game.flags.forceAltitude?.[unit.forceKey]
        add(actions, "deploy_altitude", locked !== undefined ? [locked] : (unit.initialAltitudeOptions || []))
    }
    else if (game.phase === "deploy_heading") {
        // 剧本里写死机头朝向的（「机头朝向指北针 3 方向」），只给那一个选项 ——
        // 给全部六个再让玩家"自己选对"是把书上的约束交给玩家记。
        // 1-6 是纸面航向编号。
        const fixedHeading = unit.deploymentRule?.fixedHeading
        if (Number.isInteger(fixedHeading)) {
            add(actions, "deploy_heading", [fixedHeading])
        } else {
            // ★ 只列**朝该方向走一格仍然在已启用地图内**的航向。
            //
            //   原来无条件给 1-6 —— 飞机停在最上排时，朝北(1)会直接走出地图，
            //   玩家却照样能选，选完部署下去就是一个越界状态。
            //   （多张地图拼图时是否越界要看总的 boardMapCount，
            //     相邻地图上的格子是合法的，不能只看单张地图的边。）
            //
            //   但不能给空：万一六个方向全越界（理论上不该发生），
            //   退回全部六个让玩家自己判断，总好过把人卡死。
            const mapCount = boardMapCount(game)
            // 位置从 **pendingDeploymentHex** 取，不是 unit.position ——
            // 部署阶段飞机还没真正落到盘上，unit.position 是 null，
            // 拿它算会一路 catch 成"全部越界"，过滤形同虚设。
            // pendingDeploymentHex 是纸面码（如 "0101"），先转成轴向坐标。
            let placed = null
            if (typeof game.pendingDeploymentHex === "string") {
                const mapIndex = Number.isInteger(game.pendingDeploymentMapIndex) ? game.pendingDeploymentMapIndex : 0
                try { placed = geometry.paperHexToLogical(mapIndex, game.pendingDeploymentHex) } catch (error) { placed = null }
            }
            if (!placed && unit.position) placed = unit.position
            // ★ 纸面编号 1-6 与内部编号不是同一套：
            //     纸面 1..5 -> 内部 1..5，纸面 6 -> 内部 0
            //   直接把纸面号喂给 neighbor() 会把"纸面 6"查成"内部 6"（不存在）——
            //   于是正中部署格的第六个方向被误删，而前五个因为恰好同号看着正常。
            //   必须过 paperHeadingToInternal ✓
            const legal = [1, 2, 3, 4, 5, 6].filter(paper => {
                if (!placed) return true      // 位置未知时不筛，交给后续阶段
                try {
                    const internal = geometry.paperHeadingToInternal(paper)
                    return geometry.isInsideNumberedMap(geometry.neighbor(placed, internal), mapCount)
                } catch (error) {
                    return false
                }
            })
            add(actions, "deploy_heading", legal.length ? legal : [1, 2, 3, 4, 5, 6])
        }
    }
    else if (game.phase === "choose_flight_state") {
        add(actions, "flight_state", legalStates(game, unit))
        if (canDropBombs(game, unit)) add(actions, "drop_bombs", 1)
    }
    else if (game.phase === "move_aircraft" && game.pendingSelections) {
        const p = game.pendingSelections
        if (p.movement === null) add(actions, "movement_value", p.options.movement)
        else if (p.altitude === null) add(actions, "altitude_change", p.options.altitude)
        else if (p.turns === null) add(actions, "turn_value", p.options.turns)
    } else if (game.phase === "move_aircraft" && game.pendingFlightPlan) {
        const result = flight.getLegalFlightActions(game.pendingFlightPlan, { boundaryRule: game.boundaryRule, mapCount: boardMapCount(game) })
        // 计划阶段的 altitude_change 是"吃掉一点额度"，和选阶段那个"选变化量"不是一回事。
        // 同名会让前端没法区分（一个是有参选择、一个是无参按钮），所以改名 altitude_step。
        for (const a of result.actions)
            add(actions, a.type === "finish" ? "finish_move" : a.type === "altitude_change" ? "altitude_step" : a.type)
        if (result.actions.some(a => a.type === "finish")) {
            const ready = { ...game.pendingFlightPlan, completed: true }
            for (const maneuver of special.getEligibleSpecialManeuvers(unit, ready)) {
                if (maneuver === "immelmann") add(actions, "finish_with_immelmann")
                if (maneuver === "split_s") add(actions, "finish_with_split_s")
            }
        }
    } else if (game.phase === "post_move_attack") {
        add(actions, "attack_weapon", getAvailableAttackWeapons(game, unit.id))
        add(actions, "skip_attack")
    } else if (game.phase === "choose_attack_target" && game.pendingAttack) {
        const targets = game.pendingAttack.weapon === "gun" ? gun.getLegalGunTargets(game, unit.id) : hs.getLegalHsTargets(game, unit.id)
        add(actions, "attack_target", targets); add(actions, "skip_attack")
    } else if (game.phase === "rh_resolution") {
        add(actions, "resolve_rh"); add(actions, "abort_rh_guidance")
    } else if (game.phase === "rh_launch") {
        add(actions, "rh_target", rh.getLegalRhTargets(game, unit.id))
        if (game.optionalRadarRules) add(actions, "radar_target", radar.getLegalRadarTargets(game, unit.id))
            // 规则 14.2(4)：随时可以中止 RH 导引 —— 中止就把锁定标记取下来。
        // 基础规则下这个标记是发射时自动放的，同样要能取 ✗
        if (radar.getRadarLockByLocker(game, unit.id)) add(actions, "clear_radar_lock")
        add(actions, "skip_rh_launch")
    }
    if (rh.canAbortRhGuidance(game, player, unit.id)) add(actions, "abort_rh_guidance")
    // 有可撤销的记录就给按钮（1 = 无参动作）
    if (Array.isArray(game.undo) && game.undo.length > 0) actions.undo = 1
    return Object.keys(actions).length ? actions : null
}
// 平台的快照（game_snap）把 log 换成"当时的条数"以省空间，
// 而快照预览 on_snap 会拿这份状态直接调 view —— 那时 game.log 是个数字。
// 直接 [...game.log] 会抛 "game.log is not iterable"，整个快照面板打不开。
function gameLogOf(game) {
    return Array.isArray(game.log) ? [...game.log] : []
}

// 规则 6.0 的飞机性能卡：某个飞行状态下这一格的「移动力 / 高度变化 / 回旋次数」。
// 操作面板要能直接标注"点这个操作会得到什么"，所以必须下发给前端。
function profileOfUnit(unit) {
    if (!unit || !unit.flightStateId)
        return null
    try {
        const cell = flight.getFlightProfile(unit.aircraftTypeId, unit.flightStateId, unit.damageState)
        return { movement: cell.movementOptions, altitudeChange: cell.altitudeChangeOptions,
            turns: cell.turnOptions, turnDirection: cell.turnDirection }
    } catch (error) {
        return null
    }
}

// 当前行动飞机的完整 5x5 性能矩阵，供选飞行状态时逐格标注结果。
function performanceOfCurrent(game) {
    const current = game.aircraft.find(unit => unit.id === game.currentAircraftId)
    if (!current)
        return null
    const matrix = {}
    for (const row of flightState.ROWS) {
        for (const column of flightState.COLUMNS) {
            const id = flightState.getFlightState(row, column)
            try {
                const cell = flight.getFlightProfile(current.aircraftTypeId, id, current.damageState)
                matrix[id] = { movement: cell.movementOptions, altitudeChange: cell.altitudeChangeOptions,
                    turns: cell.turnOptions, turnDirection: cell.turnDirection }
            } catch (error) { /* 该机型在这一格没有数据 */ }
        }
    }
    return { aircraftId: current.id, aircraftTypeId: current.aircraftTypeId,
        name: current.name, flightStateId: current.flightStateId,
        selectedFlightStateId: current.selectedFlightStateId || null,
        current: profileOfUnit(current), matrix }
}

// 目标选择阶段的候选目标明细。
//
// view.actions 里 attack_target / rh_target / radar_target 的值只是一串飞机编号，
// 前端拿不到射程、方位、判定值 —— 玩家看不出该打谁。
// 这里把规则算好的几何量一并下发，前端直接渲染成目标卡片。
// 单个攻击目标的下发条目（射程 / 高度差 / 方位 / 判定值）。
// 抽出来是因为 post_move_attack 阶段要把三种武器各列一遍，不能再内联一份。
function targetEntry(game, current, id, kind) {
    const target = byId(game, id)
    if (!target) return null
    const entry = { id, owner: target.owner, aircraftTypeId: target.aircraftTypeId,
        name: target.name, altitude: target.altitude, heading: target.heading,
        position: target.position, status: target.status, damageState: target.damageState,
        hex: paperHexOf(target.position), weapon: kind }
    try {
        if (kind === "gun") {
            const g = gun.getGunAttackGeometry(game, current.id, id)
            const check = gun.validateGunAttack(game, current.id, id)
            if (g) { entry.range = g.range; entry.altitudeDifference = g.altitudeDifference
                entry.aspect = g.aspect
                entry.threshold = g.threshold !== undefined ? g.threshold : (check && check.threshold) }
        } else if (kind === "hs") {
            const g = hs.getHsAttackGeometry(game, current.id, id)
            const check = hs.validateHsAttack(game, current.id, id)
            if (g) { entry.range = g.range; entry.altitudeDifference = g.altitudeDifference
                entry.aspect = g.attackerAspectFromTarget
                entry.threshold = check && check.threshold }
        } else {
            const check = rh.validateRhLaunch(game, current.id, id)
            entry.range = geometry.hexDistance(current.position, target.position)
            entry.altitudeDifference = Math.abs(current.altitude - target.altitude)
            entry.threshold = check && check.threshold
            entry.locked = !!(check && check.guidance)
        }
    } catch (error) { /* 几何算不出来就不带这些字段 */ }
    return entry
}

function attackTargetsOf(game) {
    const phase = game.phase
    if (!["post_move_attack", "choose_attack_target", "rh_launch"].includes(phase))
        return null
    const current = game.aircraft.find(unit => unit.id === game.currentAircraftId)
    if (!current)
        return null
    const actions = legalActions(game, game.active) || {}
    // ★ post_move_attack：移动刚结束，玩家还没选武器 ——
    //   这时候最需要知道"我到底够得着谁"。原来这个阶段直接返回 null ✗、
    //   界面上什么都不显示，玩家只能凭感觉猜，或者把每种武器都点一遍。
    //   现在把**三种武器各自**的合法目标一次列全，allWeapons 标记它，
    //   前端据此显示成「能打：航炮 xxx / HS xxx / RH xxx」。
    if (phase === "post_move_attack") {
        const groups = []
        const gunIds = actions.attack_weapon && actions.attack_weapon.includes("gun") ? gun.getLegalGunTargets(game, current.id) : []
        const hsIds = actions.attack_weapon && actions.attack_weapon.includes("hs") ? hs.getLegalHsTargets(game, current.id) : []
        for (const [weapon, ids] of [["gun", gunIds], ["hs", hsIds]]) {
            if (!ids.length) continue
            groups.push({ weapon, kind: weapon, targets: ids.map(id => targetEntry(game, current, id, weapon)) })
        }
        if (!groups.length) return { kind: "none", attackerId: current.id, targets: [], allWeapons: true, groups: [] }
        return { kind: "preview", attackerId: current.id, allWeapons: true, groups,
            targets: groups.reduce((acc, g) => acc.concat(g.targets), []) }
    }
    const kind = phase === "choose_attack_target"
        ? (game.pendingAttack && game.pendingAttack.weapon === "gun" ? "gun" : "hs")
        : "rh"
    const ids = phase === "choose_attack_target" ? actions.attack_target
        : (actions.rh_target || actions.radar_target)
    if (!Array.isArray(ids))
        return null

    const list = []
    for (const id of ids) {
        const entry = targetEntry(game, current, id, kind)
        if (entry) list.push(entry)
    }
    return { kind, attackerId: current.id, targets: list }
}

function newView(game, player, isReplay) {
    void isReplay
    const actions = legalActions(game, player)
    // ★ 实时比分。calculateScenarioScore 原来只在剧本结束时调一次（finishScenario），
    //   于是对局中 view.scores 一直是 empty —— 打掉一架敌机，面板上的比分纹丝不动 ✗
    //   玩家以为"击落没给分"。这里每次都算一遍：纯读、无副作用，代价可以忽略。
    const liveScore = calculateScenarioScore(game)
    // 条件胜利的**实时进度**：没有分数制的剧本（贝卡高原、81192…）靠条件判胜负，
    // 但界面原来只显示"比分 0 : 0"，玩家看不出离胜利还差多少 ✗
    // 这里把每条条件当前满不满足一并下发，前端直接渲染成进度。
    const victoryProgress = (() => {
        const victory = game.scenarioConfig?.victory
        if (!victory || !Array.isArray(victory.conditions)) return null
        return victory.conditions.map(entry => ({
            result: entry.result || null,
            message: entry.message || null,
            met: (entry.all || []).every(condition => {
                try { return scenarioFramework.matchesCondition(game, condition) } catch (error) { return false }
            }),
            parts: (entry.all || []).map(condition => {
                let met = false
                try { met = scenarioFramework.matchesCondition(game, condition) } catch (error) { met = false }
                return { type: condition.type, side: condition.side || null,
                    count: condition.count ?? null, aircraftType: condition.aircraftType || null, met }
            })
        }))
    })()
    let prompt = player === game.active ? "执行当前阶段。" : `等待 ${game.active || "系统"} 行动。`
    if (player === game.active && game.phase === "deploy_hex") prompt = "选择当前飞机的部署格。"
    if (player === game.active && game.phase === "deploy_altitude") prompt = "选择当前飞机的初始高度。"
    if (player === game.active && game.phase === "deploy_heading") prompt = "选择纸面航向1–6。"
    if (player === game.active && game.phase === "choose_flight_state") prompt = "选择飞行状态。"
    if (player === game.active && game.pendingSelections)
        prompt = actions?.movement_value ? "选择移动力。" : actions?.altitude_change ? "选择高度变化。" : "选择转向次数。"
    if (player === game.active && game.pendingFlightPlan) {
        const bits = []
        if (actions?.move_forward || actions?.rudder_roll_left || actions?.rudder_roll_right) bits.push("移动")
        if (actions?.turn_left || actions?.turn_right) bits.push("回旋")
        if (actions?.altitude_step) bits.push("改高度")
        if (actions?.finish_move) bits.push("结束")
        // 原来没有动作时只说「没有合法行动；等待规则裁定。」✗
        // 玩家看不出为什么 —— 是没移动力了？没回旋次数了？还是高度到头了？
        // 把剩余数值一起打出来，一眼就知道卡在哪 ✓
        if (bits.length) {
            prompt = "逐步执行：" + bits.join(" / ") + "。"
        } else {
            const p = game.pendingFlightPlan
            const left = []
            if (Number.isInteger(p.movementRemaining)) left.push("移动力 " + p.movementRemaining)
            if (Number.isInteger(p.turnsRemaining)) left.push("回旋 " + p.turnsRemaining)
            if (Number.isInteger(p.altitudeRemaining)) left.push("高度变化 " + p.altitudeRemaining)
            prompt = "没有可执行的动作（剩余 " + (left.length ? left.join(" / ") : "—") + "）" +
                "。需要满足飞行计划的最终值才能结束。"
        }
    }
    if (player === game.active && game.phase === "post_move_attack") prompt = "选择攻击武器或放弃攻击。"
    if (player === game.active && game.phase === "choose_attack_target") prompt = "选择合法攻击目标或放弃攻击。"
    if (player === game.active && game.phase === "rh_resolution") prompt = "继续锁定并判定，或放弃锁定解除这枚导弹。"
    if (player === game.active && game.phase === "rh_launch") prompt = "选择RH目标或放弃发射。"
    const aircraft = game.aircraft.map(unit => clone({ id: unit.id, owner: unit.owner,
        aircraftTypeId: unit.aircraftTypeId, name: unit.name, position: unit.position,
        altitude: unit.altitude, heading: unit.heading, flightStateId: unit.flightStateId,
        selectedFlightStateId: unit.selectedFlightStateId, damageState: unit.damageState,
        exited: unit.exited, crashed: unit.crashed, status: unit.status, deployed: unit.deployed !== false,
        gunClass: unit.gunClass, gunAmmo: unit.gunAmmo, radarValue: unit.radarValue, ammo: unit.ammo, weapons: unit.weapons,
        attackUsedThisTurn: unit.attackUsedThisTurn, attackTypeUsed: unit.attackTypeUsed,
        // 高度表要标出"这架本回合已经动过了"（规则 8.0 的行动顺序推进）
        actedThisTurn: unit.actedThisTurn === true,
        trails: unit.trails || [],
        profile: profileOfUnit(unit) }))
    const movement = game.pendingFlightPlan ? clone({ aircraftId: game.pendingFlightPlan.aircraftId,
        flightStateId: game.pendingFlightPlan.flightStateId,
        movementAllowance: game.pendingFlightPlan.movementAllowance,
        movementRemaining: game.pendingFlightPlan.movementRemaining,
        altitudeChange: game.pendingFlightPlan.altitudeChange,
        turnAllowance: game.pendingFlightPlan.turnAllowance, turnsRemaining: game.pendingFlightPlan.turnsRemaining,
        turnDirection: game.pendingFlightPlan.turnDirection, position: game.pendingFlightPlan.position,
        // 移动进行中的高度：高度表要用它实时更新标记位置
        altitude: game.pendingFlightPlan.altitude,
        altitudeChange: game.pendingFlightPlan.altitudeChange,
        altitudeRemaining: game.pendingFlightPlan.altitudeRemaining,
        heading: game.pendingFlightPlan.heading, exited: game.pendingFlightPlan.exited,
        completed: game.pendingFlightPlan.completed, turnStartFlightStateId: game.pendingFlightPlan.turnStartFlightStateId,
        selectedFlightStateId: game.pendingFlightPlan.selectedFlightStateId,
        specialManeuver: game.pendingFlightPlan.specialManeuver,
        specialManeuverCompleted: game.pendingFlightPlan.specialManeuverCompleted,
        lastEntryDirection: game.pendingFlightPlan.lastEntryDirection }) : null
    const status = game.pendingFlightPlan && flight.getLegalFlightActions(game.pendingFlightPlan,
        { boundaryRule: game.boundaryRule, mapCount: boardMapCount(game) }).status
    return { state: game.state, phase: game.phase, active: game.active, prompt,
        log: gameLogOf(game), actions, turn: game.turn, currentAircraftId: game.currentAircraftId,
        initiativeOrder: [...game.initiativeOrder], aircraft, movement,
        factions: clone(game.factions || {}), player1Role: game.player1Role || ROLES[0], player2Role: game.player2Role || ROLES[1],
        // 实时比分（见 newView 开头的说明）。结算后 finishScenario 会写进 game.scores，
        // 但那时已经 game_over，界面读的就是这一份 liveScore。
        scores: liveScore.scores,
        scoreBreakdown: liveScore.breakdown,
        victoryProgress,
        // 剧本描述弹窗要用的那份数据。只挑界面要显示的字段 ——
        // scenarioConfig 里还有 roles/victory 之类引擎内部结构，没必要过网。
        scenarioBrief: game.scenarioConfig ? {
            number: game.scenarioConfig.number === undefined ? null : game.scenarioConfig.number,
            name: game.scenarioConfig.name, turnLimit: game.scenarioConfig.turnLimit,
            maps: clone(game.scenarioConfig.maps),
            boundaryRule: game.scenarioConfig.boundaryRules.default,
            sides: clone(game.scenarioConfig.sides),
            // ★ roles 必须下发。它是 { player1: "Red", player2: "Blue" } 的映射 ——
            //   2026-10-16 按"美系=蓝 / 苏系=红"重排过一批剧本之后，
            //   弹窗里只写「叙利亚军 vs 以色列军」，玩家看不出自己操作哪一方 ✗
            //   （原来注释里写"roles 之类引擎内部结构没必要过网"，那是界面还不需要的时候。）
            roles: clone(game.scenarioConfig.roles || {}),
            forces: game.scenarioConfig.forces.map(force => clone({
                side: force.side, aircraftType: force.aircraftType, count: force.count,
                altitude: force.altitude, deployment: force.deployment, variant: force.variant || null
            })),
            // 「离开地图」：边界怎么处理 + 这个剧本专属的脱出计分/胜利条款。
            // 文案由 modules/edge-brief.js 统一生成，和创建页的剧本简报是同一份。
            edgeBrief: edgeBrief.buildEdgeBrief(game.scenarioConfig, {
                aircraftName: id => { const card = cards.find(c => c.id === id); return card && card.names ? (card.names.zh || card.names.en) : id }
            }),
            victoryText: game.scenarioConfig.victoryText || null,
            specialRules: game.scenarioConfig.specialRules || null,
            historical: game.scenarioConfig.historical || null,
            // 计分表。规则书每个剧本的 (5) 里那串"击落一架得几分、造成损伤得几分"，
            // 以前完全没往界面上送，弹窗里根本看不到 ✗
            scoring: game.scenarioConfig.scoring ? clone(game.scenarioConfig.scoring) : null,
            // 结构化的胜利/失败条件。victoryText 是给人读的整段话，
            // 这一份是引擎真正在判的东西 —— 两边都摊出来，玩家才能对上账。
            victoryConditions: game.scenarioConfig.victory ? clone(game.scenarioConfig.victory.conditions || []) : [],
            victoryFallback: game.scenarioConfig.victory ? (game.scenarioConfig.victory.fallback || null) : null
        } : null,
        scenario: game.scenario || null,
        // 规则 3.2 补上的地图也要画出来。棋盘是竖着拼的，往下接一张即可。
        mapLayout: (function () {
            const base = clone(game.scenarioConfig?.maps
                || Array.from({ length: game.mapCount || 1 }, (unused, index) => ({ id: String.fromCharCode(65 + index), mapIndex: index })))
            for (let index = base.length; index < boardMapCount(game); index++)
                base.push({ id: String.fromCharCode(65 + index), mapIndex: index })
            return base
        })(),
        breakdown: clone(game.scoreBreakdown || []), optionalRadarRules: game.optionalRadarRules === true,
        rhGuidance: clone(game.rhGuidance || []), rhCurrentAircraftId: ["rh_resolution", "rh_launch"].includes(game.phase) ? game.currentAircraftId : null,
        radarLocks: clone(game.radarLocks || []),
          performance: performanceOfCurrent(game),
          attackTargets: attackTargetsOf(game),
        // 选纸面航向时，前端要拿这个格号算出周围 6 个邻格来做点击选择
        pendingDeploymentHex: game.pendingDeploymentHex || null,
        // 部署格所在的图号。规则 12.x 的部署是"某架飞机在某一张图上"，
        // 图号来自 unit.deploymentRule.mapIndex，不是从格号推出来的。
        pendingDeploymentMapIndex: (function () {
            const unit = game.aircraft.find(a => a.id === game.currentAircraftId)
            return unit && unit.deploymentRule && Number.isInteger(unit.deploymentRule.mapIndex)
                ? unit.deploymentRule.mapIndex : 0
        })(),
        blocked: status === "no_legal_actions", result: game.result, victory: game.victory }
}
function normalize(arg) { return typeof arg === "string" && /^-?\d+$/.test(arg) ? Number(arg) : arg }
function offered(actions, verb, arg) {
    if (!actions || !(verb in actions)) throw new RangeError("Action is not legal in this phase: " + verb)
    const values = actions[verb]
    if (Array.isArray(values) && !values.includes(arg)) throw new RangeError("Action argument was not offered")
    if (values === 1 && arg !== null && arg !== undefined) throw new RangeError("Action takes no argument")
}
// ---------------------------------------------------------------------------
// 撤销（平台约定：模块自己维护 state.undo 这个栈，平台只管把 "undo" 当普通动作转进来）
//
// 粒度按用户要求定在**投骰子**上：
//   掷过骰子的动作是一个"提交点"，之前的记录全部作废 —— 这样撤销不会变成重掷 ✗
//   判定靠 game.seed：random() 每取一次数就改 seed，所以 seed 变了就是投过骰子。
//
// 平台侧（server.js L4353）在存快照时会把 state.undo 摘掉单独传，
// 所以栈本身不会被塞进每个快照里，不会指数膨胀 ✓
// ---------------------------------------------------------------------------
const UNDO_LIMIT = 20
// 快照里的日志只留尾巴。日志是唯一会无限长起来的东西，
// 全量复制会让每个快照越来越大；恢复时按 logLength 截回当时的长度即可。
const UNDO_LOG_KEEP = 40

function snapshotForUndo(game) {
    const save = JSON.parse(JSON.stringify(game, (key, value) =>
        (key === "undo" || key === "rollback" || key === "rollback_state") ? undefined : value))
    save.logLength = Array.isArray(game.log) ? game.log.length : 0
    save.log = Array.isArray(game.log) ? game.log.slice(-UNDO_LOG_KEEP) : []
    return save
}

function pushUndo(game) {
    if (!Array.isArray(game.undo)) game.undo = []
    game.undo.push(snapshotForUndo(game))
    while (game.undo.length > UNDO_LIMIT) game.undo.shift()
}

function popUndo(game) {
    if (!Array.isArray(game.undo) || !game.undo.length) return false
    const save = game.undo.pop()
    const stack = game.undo
    const fullLog = Array.isArray(game.log) ? game.log : []
    const logLength = save.logLength
    delete save.logLength
    delete save.log
    // ★ 必须**整体替换**，不能 Object.assign ✗
    //
    //   Object.assign 只覆盖快照里有的键 —— 快照生成之后**新增**的键会留在
    //   game 上，于是恢复出的是一个"半旧半新"的状态。
    //   典型症状：撤销跨过回合边界（比如蓝方撤掉红方的一次移动）之后，
    //   currentAircraftId 还指着蓝机，而 game.active 已经回到红方 ——
    //   模块里那句
    //       if (player !== game.active || … || game.currentAircraftId === null) return null
    //   直接返回 null，界面上就是「没有合法行动；等待规则裁定。」✗
    //
    //   先把快照里没有的键删掉，再整体覆盖 —— 这样恢复出来才是那一刻的真状态 ✓
    for (const key of Object.keys(game)) {
        if (key === "undo") continue
        if (!Object.prototype.hasOwnProperty.call(save, key)) delete game[key]
    }
    Object.assign(game, save)
    // 日志截回当时的长度：快照里只有尾巴，拿它整段替换会把更早的记录丢掉
    game.log = fullLog.slice(0, Number.isInteger(logLength) ? logLength : fullLog.length)
    game.undo = stack
    return true
}

function newAction(game, player, verb, arg) {
    if (verb === "undo") {
        if (!popUndo(game)) throw new RangeError("没有可以撤销的操作")
        game.log.push(`${player} 撤销了上一次操作。`)
        return game
    }
    const seedBefore = game.seed
    pushUndo(game)
    let next
    try {
        next = dispatchAction(game, player, verb, arg)
    } catch (error) {
        game.undo.pop()            // 动作没生效，撤掉这次快照
        throw error
    }
    // 掷过骰子 -> 这是提交点，之前的记录不能再撤（否则等于重掷）
    if (next.seed !== seedBefore) {
        next.undo = []
        next.log.push("掷骰判定 —— 此前的操作已不可撤销。")
    }
    return next
}

function dispatchAction(game, player, verb, arg) {
    if (!game || typeof game !== "object") throw new TypeError("Game state is required")
    if (!ROLES.includes(player)) throw new RangeError("Unknown player: " + player)
    if (player !== game.active) throw new RangeError("It is not this player's turn")
    if (verb !== "deploy_hex") arg = normalize(arg)
    offered(legalActions(game, player), verb, arg)
    const unit = byId(game, game.currentAircraftId)
    if (unit.owner !== player) throw new RangeError("Current aircraft belongs to another player")
    if (verb === "abort_rh_guidance") {
        const stopped = rh.abortRhGuidance(game, unit.id)
        if (!stopped.valid) throw new RangeError("Cannot abort RH guidance")
        archiveGuidance(game, stopped.guidance); game.log.push(`${unit.owner} #${unit.id + 1} 主动中止RH导引。`)
        if (game.phase === "rh_resolution") { game.rhResolutionQueue.shift(); advanceRhResolutionQueue(game) }
        return game
    } else if (game.phase === "rh_resolution") {
        resolveRhGuidance(game, rh.getActiveGuidanceByLauncher(game, unit.id).id)
        if (checkImmediateScenarioVictory(game)) return game
        game.rhResolutionQueue.shift(); advanceRhResolutionQueue(game); return game
    } else if (game.phase === "rh_launch") {
        if (verb === "radar_target") {
            const result = attemptRadarLock(game, unit.id, arg)
            if (result.result === "failed") { game.rhLaunchQueue.shift(); advanceRhLaunchQueue(game) }
            return game
        }
        if (verb === "clear_radar_lock") { clearRadarLock(game, unit.id); return game }
        if (verb === "rh_target") fireRh(game, unit.id, arg)
        game.rhLaunchQueue.shift(); advanceRhLaunchQueue(game); return game
    } else if (verb === "reveal_bombers") {
        if (!canRevealBombers(game, unit)) throw new RangeError("Bombers cannot be revealed now")
        revealBombers(game, unit.scenarioSide)
    } else if (verb === "take_upgrade") {
        if (!canTakeUpgrade(game, unit)) throw new RangeError("Upgrade cannot be taken now")
        takeUpgrade(game, unit)
    } else if (verb === "declare_ace") {
        if (!canDeclareAce(game, unit)) throw new RangeError("Ace cannot be declared now")
        declareAce(game, unit)
    } else if (verb === "deploy_hex") {
        game.pendingDeploymentHex = arg; setPhase(game, unit.initialAltitudeOptions ? "deploy_altitude" : "deploy_heading")
    } else if (verb === "deploy_altitude") {
        unit.altitude = arg
        // 记下这个编队选了多高，后面同编队的飞机只给这一个值
        if (unit.altitudeSameForForce) {
            game.flags.forceAltitude = { ...(game.flags.forceAltitude || {}), [unit.forceKey]: arg }
        }
        setPhase(game, "deploy_heading")
    } else if (verb === "deploy_heading") {
        if (!game.pendingDeploymentHex) throw new RangeError("Deployment hex must be selected first")
        unit.position = geometry.paperHexToLogical(unit.deploymentRule?.mapIndex || 0, game.pendingDeploymentHex)
        unit.heading = geometry.paperHeadingToInternal(arg); unit.deployed = true
        // 格号带图号：三张图的格号都是 01-18 各自独立，光写 0101 分不清是哪张图
                const fixedHeading = unit.deploymentRule?.fixedHeading
                game.log.push(`${game.factions[unit.owner]} ${unit.name.zh} #${unit.id + 1}部署于${paperHexOf(unit.position)}，航向${arg}${Number.isInteger(fixedHeading) ? "（剧本指定）" : ""}。`)
        game.deploymentQueue.shift(); game.pendingDeploymentHex = null; beginDeploymentUnit(game)
    } else if (verb === "drop_bombs") {
        if (!canDropBombs(game, unit)) throw new RangeError("Bombs cannot be dropped now")
        // 扔完不结束阶段 —— 玩家正要拿新的可达状态去选飞行状态
        dropBombs(game, unit)
    } else if (verb === "drop_bombs") {
        if (!canDropBombs(game, unit)) throw new RangeError("Bombs cannot be dropped now")
        // 扔完不结束阶段 —— 玩家正要拿新的可达状态去选飞行状态
        dropBombs(game, unit)
    } else if (verb === "flight_state") {
        unit.selectedFlightStateId = arg; game.log.push(`${player} #${unit.id + 1} 选择 ${arg}。`)
        game.stateSelectionQueue.shift(); game.currentAircraftId = null; game.active = null; beginSelection(game)
    } else if (["movement_value", "altitude_change", "turn_value"].includes(verb)) {
        const key = verb === "movement_value" ? "movement" : verb === "altitude_change" ? "altitude" : "turns"
        game.pendingSelections[key] = arg; autoFill(game.pendingSelections); makePlanIfReady(game)
    } else if (game.phase === "post_move_attack") {
        if (verb === "skip_attack") finishGunWindow(game, unit)
        else { game.pendingAttack = { weapon: arg }; setPhase(game, "choose_attack_target") }
    } else if (game.phase === "choose_attack_target") {
        if (verb === "skip_attack") { finishGunWindow(game, unit); return game }
        if (game.pendingAttack.weapon === "gun") fireGun(game, unit.id, arg)
        else if (game.pendingAttack.weapon === "hs") fireHs(game, unit.id, arg)
        else throw new RangeError("Unknown attack weapon")
        if (checkImmediateScenarioVictory(game)) return game
        finishGunWindow(game, unit)
    } else {
        if (verb === "finish_with_immelmann" || verb === "finish_with_split_s") {
            const maneuver = verb === "finish_with_immelmann" ? "immelmann" : "split_s"
            game.pendingFlightPlan = special.applyEndOfMoveManeuver(unit, { ...game.pendingFlightPlan, completed: true }, maneuver)
            game.log.push(`${player} #${unit.id + 1} 完成${maneuver === "immelmann" ? "殷麦曼回旋" : "分裂S"}，航向反转180度。`)
        } else {
            const type = verb === "finish_move" ? "finish" : verb === "altitude_step" ? "altitude_change" : verb
            game.pendingFlightPlan = flight.applyFlightAction(game.pendingFlightPlan, { type },
                { boundaryRule: game.boundaryRule, mapCount: boardMapCount(game) })
            // 规则 3.2：飞出去就补地图。要在下一步动作之前补，
            // 否则下一次 getLegalFlightActions 拿到的还是旧棋盘。
            growBoardFor(game, game.pendingFlightPlan.position)
            // 剧本 17：落格之后判尾扰动 / 碰撞。放在这里而不是 flight-movement 里 ——
            // 那边是纯函数（只动 plan，拿不到 game）。
            if (type === "move_forward" || type === "rudder_roll_left" || type === "rudder_roll_right") {
                const moving = { ...unit, position: game.pendingFlightPlan.position, altitude: game.pendingFlightPlan.altitude }
                checkHazards(game, moving)
                // 判定可能改了 altitude / crashed，回写
                unit.altitude = Math.min(unit.altitude, moving.altitude)
                if (moving.crashed) { game.pendingFlightPlan.crashed = true; game.pendingFlightPlan.completed = true }
            }
            // 逐步动作不单独入日志（只记最终结果），但要记进轨迹供地图画航迹。
            const trace = game.moveTrace
            if (trace && trace.aircraftId === unit.id) {
                if (type === "move_forward" || type === "rudder_roll_left" || type === "rudder_roll_right") {
                    const step = game.pendingFlightPlan.position
                    if (step) trace.path.push({ q: step.q, r: step.r })
                } else if (type === "turn_left" || type === "turn_right") {
                    trace.turns += 1
                }
            }
        }
        if (game.pendingFlightPlan.completed) commitPlan(game)
    }
    return game
}

exports.setup = newSetup
exports.view = newView
exports.action = newAction
exports.getLegalGunTargets = gun.getLegalGunTargets
exports.validateGunAttack = gun.validateGunAttack
exports.getGunAttackGeometry = gun.getGunAttackGeometry
exports.classifyGunAspect = gun.classifyGunAspect
exports.getLegalHsTargets = hs.getLegalHsTargets
exports.validateHsAttack = hs.validateHsAttack
exports.getHsAttackGeometry = hs.getHsAttackGeometry
exports.getActiveGuidanceByLauncher = rh.getActiveGuidanceByLauncher
exports.isAircraftGuiding = rh.isAircraftGuiding
exports.getLegalRhTargets = rh.getLegalRhTargets
exports.validateRhLaunch = rh.validateRhLaunch
exports.createRhGuidance = rh.createRhGuidance
exports.canAbortRhGuidance = rh.canAbortRhGuidance
exports.abortRhGuidance = rh.abortRhGuidance
exports.validateRhResolution = rh.validateRhResolution
exports.resolveRhRoll = rh.resolveRhRoll
exports.getRadarLockByLocker = radar.getRadarLockByLocker
exports.hasOwnRadarLock = radar.hasOwnRadarLock
exports.calculateModifiedRadarValue = radar.calculateModifiedRadarValue
exports.validateRadarLockAttempt = radar.validateRadarLockAttempt
exports.getLegalRadarTargets = radar.getLegalRadarTargets
exports.resolveRadarRoll = radar.resolveRadarRoll
exports.cleanupRadarLocks = cleanupRadarLocks
exports.SPECIAL_MANEUVERS = special.SPECIAL_MANEUVERS
exports.getEligibleSpecialManeuvers = special.getEligibleSpecialManeuvers
exports.canPerformImmelmann = special.canPerformImmelmann
exports.canPerformSplitS = special.canPerformSplitS
exports.canUseRudderRoll = special.canUseRudderRoll
exports.getRudderRollDestination = special.getRudderRollDestination
exports.applyEndOfMoveManeuver = special.applyEndOfMoveManeuver
exports.calculateScenarioScore = calculateScenarioScore
exports.checkScenarioEnd = checkScenarioEnd
exports.finishScenario = finishScenario
exports.evaluateScenarioVictory = scenarioFramework.evaluateVictory
exports.checkImmediateScenarioVictory = checkImmediateScenarioVictory
exports._test = Object.freeze({ PHASES, determineInitiativeOrder, legalStates, fireGun, fireHs, fireRh, resolveRhGuidance, attemptRadarLock, clearRadarLock,
    beginRhResolutionPhase, advanceRhResolutionQueue, beginRhLaunchPhase, advanceRhLaunchQueue, cancelRhGuidance, clear_undo, getAvailableAttackWeapons,
    deploymentHexes, beginDeploymentUnit, newScenarioSetup, KOREA_SCENARIO_ID, PAKISTAN_SCENARIO_ID, LINEBACKER_SCENARIO_ID, DEVELOPMENT_SCENARIO })
