"use strict"

const cards = require("../data/aircraft-cards.js")
const { altitude: limits } = require("../data.js")
const geometry = require("./map-geometry.js")
const { resolveBoundaryStep } = require("./boundary.js")
const states = require("./flight-state.js")
const special = require("./special-maneuvers.js")
const copy = value => JSON.parse(JSON.stringify(value))
function requireValue(condition, message) { if (!condition) throw new RangeError(message) }
// 规则 9.0(2)：处于轰炸状态的飞机「移动力减 1」（剧本 2/6/8/9 都这么写）。
// 减在 profile 这一层，出选项和校验就都看到同一组数值 ——
// 只在出选项的地方减，校验会按未减的原始表判，计划永远通不过。
const BOMBER_MOVEMENT_PENALTY = 1
function getFlightProfile(type, state, damageState = "normal") {
    const card = cards.find(c => c.id === type)
    requireValue(card, "Unknown aircraftTypeId: " + type)
    const { row, column } = states.getFlightStatePosition(state)
    const cell = card.flightTable?.[row]?.[column]
    requireValue(cell, "Missing flight profile: " + type + "/" + state)
    for (const field of ["movement", "altitudeChange", "turns"])
        requireValue(Array.isArray(cell[field]) && cell[field].every(Number.isSafeInteger), "Invalid flight field: " + field)
    requireValue(cell.movement.length && cell.movement.every(x => x >= 0) && cell.turns.every(x => x >= 0), "Invalid movement or turns")
    // ★ 这里原来要求「水平行的高度变化必须是 0」✗ —— 太死。
    //
    //   卡片上「水平急左 / 水平急右」确实有值：18 格、9 个机型，
    //   模式整齐（f-104/f-105/f-4/j-7/mig-19/mig-21/mig-25/su-22 都是 -1，
    //   mig-23 是 -2）—— 这不是抄错，是**设计**：急转弯要掉高度 ✓
    //
    //   结果这条校验把它们全判成 "Altitude/state conflict"，
    //   再被 legalStates 的 catch 静默吞掉，表现就是"水平急左/急右点不动" ✗
    //   —— 和米格-15 的「爬升急左」是同一类受害者。
    //
    //   放宽成：水平行**不能爬升**（x <= 0），急转掉一点高度是允许的 ✓
    requireValue(cell.altitudeChange.every(x => row === "level" ? x <= 0 : row.includes("climb") ? x > 0 : x < 0), "Altitude/state conflict: " + type + "/" + state)
    requireValue(column !== "straight" || cell.turns.every(x => x === 0), "Straight profile cannot turn")
    const penalty = damageState === "misbombed" ? BOMBER_MOVEMENT_PENALTY : 0
    const movementOptions = penalty
        ? [...new Set(cell.movement.map(value => Math.max(0, value - penalty)))]
        : [...cell.movement]
    // ★ 卡片上的 "-" 是「**这一项不适用**」，不是「这个状态做不了」。
    //
    //   parseValues("-") 得到 []，于是 altitudeChangeOptions 为空，
    //   而 legalStates 里那句 "o.movement.length && o.altitude.length && o.turns.length"
    //   就把整格剔掉了 ✗ —— 症状：米格-15 明明「爬升急左」在 2 格范围内
    //   （爬升左 → 爬升急左 只差 1 列）却点不动。
    //
    //   同一个 return 里 turns 早就按「空 = 0」处理了，altitude 却没有 ——
    //   两处标准不一致才是这个 bug 的根 ✓
    //
    //   现在统一：空缺 = 该项为 0。高度不变、不消耗回旋，都是合法结果 ✓，
    //   而"这架飞机做不了这个状态"应该由卡片扫描件上真的空白来表达，
    //   不是靠缺省值去猜 ✗
    const turnsOptions = cell.turns.length ? [...cell.turns] : [0]
    const altitudeOptions = cell.altitudeChange.length ? [...cell.altitudeChange] : [0]
    return { movementOptions, altitudeChangeOptions: altitudeOptions, turnOptions: turnsOptions,
        turnDirection: column.includes("left") ? "left" : column.includes("right") ? "right" : "none" }
}
function createFlightPlan(a, state, selected, context = {}) {
    requireValue(a && !a.exited && !a.crashed && !a.completed, "Aircraft cannot act")
    requireValue(typeof a.aircraftId === "string" || Number.isSafeInteger(a.aircraftId), "Invalid aircraftId")
    geometry.neighbor(a.position, a.heading)
    requireValue(Number.isSafeInteger(a.altitude) && a.altitude >= limits.min && a.altitude <= limits.max, "Invalid altitude")
    requireValue(a.flightStateId, "Current flightStateId required")
    requireValue(states.canTransitionFlightState(a.flightStateId, state, a, a.damageState), "Illegal flight state transition")
    const p = getFlightProfile(a.aircraftTypeId, state, a.damageState)
    requireValue(selected && p.movementOptions.includes(selected.movementAllowance), "Invalid movementAllowance")
    // ★ 高度选项可能被**剧本**改过，不能只认卡面。
    //
    // 剧本 2「到第 2 回合为止可回旋但不能变高度」会把选项压成 [0]，
    // 而卡面写的是 [3] —— 玩家被给了 0、校验却拿卡面比，直接抛
    // "Invalid or missing altitudeChange option"，剧本根本走不下去 ✗
    //
    // 所以由调用方（rules.src.js 的 flightOptionsFor）把**它实际给出的**
    // 选项传进来，计划把它记下来，后面 validate/canFinish 都用这一份。
    const altOptions = Array.isArray(context.altitudeOptions) ? context.altitudeOptions : p.altitudeChangeOptions
    requireValue(altOptions.includes(selected.altitudeChange), "Invalid or missing altitudeChange option")
    requireValue(p.turnOptions.length ? p.turnOptions.includes(selected.turnAllowance) : selected.turnAllowance === 0, "Invalid turnAllowance")
    // ★ 准入校验：这个回旋次数在当前移动力下**做得完**吗？
    //
    //   规则 10.3(4)：同一格只能回旋一次，再次回旋前至少要向前直行 1 格。
    //   第一次回旋是白给的（起步还没转过），之后每次都要一格直行垫着。
    //   所以需要：移动力 >= 回旋次数 - 1
    //
    //   之前不查这一条，玩家能选到"注定做不完"的状态，
    //   走几步就再也出不来，界面上只剩一句"没有合法行动"✗
    //   （实战 #10182 就是这么卡死的）
    if (selected.turnAllowance > 0 && selected.movementAllowance < selected.turnAllowance - 1) {
        throw new RangeError("这个飞行状态做不完：需要回旋 " + selected.turnAllowance +
            " 次，而移动力只有 " + selected.movementAllowance +
            " 点 —— 规则 10.3(4) 要求两次回旋之间至少直行 1 格，凑不出这么多。请选回旋次数更少的状态。")
    }
    // 规则 10.1(2)：「高度层的变化与地图上的移动视为同时进行」。
    // 所以这里**不**把高度一次性加上去，而是记成"还要变多少"，
    // 由玩家在移动过程中用 altitude_change 动作逐点消耗。
    // finalAltitude 只用来做越界校验；计划本身的 altitude 从初始高度起步，
    // 由 altitude_change 逐步爬到 finalAltitude（规则 10.1(2) 同时进行）。
    const finalAltitude = a.altitude + selected.altitudeChange
    requireValue(finalAltitude >= limits.min && finalAltitude <= limits.max, "Altitude outside supported range; ruling required")
    requireValue(Number.isSafeInteger(selected.altitudeChange), "Invalid altitudeChange")
    requireValue(context.requireAllTurns === undefined || typeof context.requireAllTurns === "boolean", "Invalid requireAllTurns")
    return { aircraftId: a.aircraftId, aircraftTypeId: a.aircraftTypeId, flightStateId: state,
        movementAllowance: selected.movementAllowance, movementRemaining: selected.movementAllowance,
        altitudeChange: selected.altitudeChange, initialAltitude: a.altitude,
        // 本计划的**有效**高度选项（剧本可能压过卡面）。validate/canFinish 都用它。
        altitudeOptions: [...altOptions],
        // altitude 从**初始高度**起步，随 altitude_change 逐步变化；
        // altitudeRemaining 是还没消耗的额度（带符号：爬升为正、下降为负）
        altitude: a.altitude, altitudeRemaining: selected.altitudeChange,
        turnAllowance: selected.turnAllowance, turnsRemaining: selected.turnAllowance, turnDirection: p.turnDirection,
        requireAllTurns: context.requireAllTurns === true, position: copy(a.position), heading: a.heading,
        turnStartFlightStateId: a.flightStateId, selectedFlightStateId: state,
        damageState: a.damageState || "normal",
        specialManeuver: null, specialManeuverEligible: [], specialManeuverCompleted: false, usedRudderRoll: false,
        lastEntryDirection: Number.isInteger(a.lastEntryDirection) ? a.lastEntryDirection : Number.isInteger(a.lastEntryHeading) ? a.lastEntryHeading : null,
        lastEntryHeading: Number.isInteger(a.lastEntryDirection) ? a.lastEntryDirection : Number.isInteger(a.lastEntryHeading) ? a.lastEntryHeading : null,
        lastAction: null, hasMovedSinceLastTurn: true, turnedHexes: [], visitedSteps: [], exited: false, exitEvent: null, crashed: false, completed: false }
}
function key(position) { return position.q + "," + position.r }
function validateFlightPlan(plan) {
    try {
        const p = getFlightProfile(plan.aircraftTypeId, plan.flightStateId, plan.damageState)
        geometry.neighbor(plan.position, plan.heading)
        requireValue(p.movementOptions.includes(plan.movementAllowance), "Invalid selected movementAllowance")
        requireValue((p.turnOptions.length ? p.turnOptions : [0]).includes(plan.turnAllowance), "Invalid turn allowance")
        for (const [remaining, allowance] of [[plan.movementRemaining, plan.movementAllowance], [plan.turnsRemaining, plan.turnAllowance]])
            requireValue(Number.isSafeInteger(remaining) && remaining >= 0 && remaining <= allowance, "Invalid remaining allowance")
        requireValue(plan.turnDirection === p.turnDirection && plan.altitude >= limits.min && plan.altitude <= limits.max, "Invalid direction or altitude")
        // 已变的高度 = 总额度 - 剩余额度
        requireValue(plan.altitude === plan.initialAltitude + (plan.altitudeChange - plan.altitudeRemaining), "Altitude/allowance mismatch")
        requireValue(Number.isSafeInteger(plan.altitudeRemaining) &&
            (plan.altitudeChange >= 0
                ? plan.altitudeRemaining >= 0 && plan.altitudeRemaining <= plan.altitudeChange
                : plan.altitudeRemaining <= 0 && plan.altitudeRemaining >= plan.altitudeChange), "Invalid altitudeRemaining")
        const altOpts = Array.isArray(plan.altitudeOptions) ? plan.altitudeOptions : p.altitudeChangeOptions
        requireValue(altOpts.includes(plan.altitudeChange), "Invalid selected altitudeChange")
        requireValue(Array.isArray(plan.visitedSteps) && Array.isArray(plan.turnedHexes), "Invalid history")
        requireValue(plan.lastEntryHeading === null || (Number.isInteger(plan.lastEntryHeading) && plan.lastEntryHeading >= 0 && plan.lastEntryHeading <= 5), "Invalid lastEntryHeading")
        requireValue(plan.lastEntryDirection === null || (Number.isInteger(plan.lastEntryDirection) && plan.lastEntryDirection >= 0 && plan.lastEntryDirection <= 5), "Invalid lastEntryDirection")
        for (const name of ["exited", "crashed", "completed", "hasMovedSinceLastTurn", "requireAllTurns"])
            requireValue(typeof plan[name] === "boolean", "Invalid flag: " + name)
        requireValue(!plan.exited || plan.completed, "Exited plan must be completed")
        requireValue(plan.visitedSteps.filter(x => ["move_forward", "rudder_roll_left", "rudder_roll_right"].includes(x.type)).length === plan.movementAllowance - plan.movementRemaining, "Movement/history mismatch")
        requireValue(plan.visitedSteps.filter(x => x.type === "turn_left" || x.type === "turn_right").length === plan.turnAllowance - plan.turnsRemaining, "Turn/history mismatch")
        requireValue(plan.visitedSteps.filter(x => x.type === "altitude_change").length === Math.abs(plan.altitudeChange - plan.altitudeRemaining), "Altitude/history mismatch")
        return { valid: true, errors: [] }
    } catch (error) { return { valid: false, errors: [error.message] } }
}
function canFinishFlightPlan(plan) {
    if (!validateFlightPlan(plan).valid || plan.crashed) return false
    if (plan.exited) return true
    const used = plan.movementAllowance - plan.movementRemaining
    const profile = getFlightProfile(plan.aircraftTypeId, plan.flightStateId, plan.damageState)

    // ★ 高度变化按**范围**判，不是"必须走完选的那个值"。
    //
    // 规则 10.0(3)：「飞机性能卡中，有显示了一定范围数值的数据。这代表着只要在该范围内行动即可。」
    //   例：F-4「移动力4、高度层的变化1~2、回旋次数1」-> 必须移动 4 格、高度上升 **1 或 2**。
    //
    // 原来这里写的是 `if (plan.altitudeRemaining !== 0) return false` ——
    // 只要选了 2 就必须爬满 2 层 ✗ 选 1 也走不动 ✗ 玩家报的就是这个。
    //
    // 移动力那一侧的写法本来就是对范围的（used ∈ movementOptions），
    // 高度这边照抄同一套即可：看**实际变化量**落不落在允许范围里。
    //
    // 注意 actual 必须真的落在范围里 —— 水平飞行时范围是 [0]，所以"一点不变"才合法；
    // 爬升时范围是 [1,2]，0 不在里面，"没爬"不合法。这一条和 10.0(2) 的"必须消耗"并不冲突：
    // 10.0(2) 说的是数值要用掉，10.0(3) 说的是范围内即可。
    const altOptions = Array.isArray(plan.altitudeOptions) ? plan.altitudeOptions : profile.altitudeChangeOptions
    const actual = plan.altitude - plan.initialAltitude
    if (!altOptions.includes(actual)) return false

    // 转向次数：同样按范围判（规则 10.0(3) 对三种数值一视同仁）。
    //
    // 原来这里是 `(!plan.requireAllTurns || plan.turnsRemaining === 0)` ——
    // 而 requireAllTurns **在 rules.src.js 里根本没人传**，恒为 false，
    // 于是这一条恒真：卡片写「回旋次数 1」也可以**一次都不转**就结束 ✗
    // 那和 10.0(2)「各项数值必须消耗完」直接冲突。
    //
    // 现在三种数值用的是同一套写法：
    //   移动力  used      ∈ movementOptions
    //   高度    actual    ∈ altitudeChangeOptions
    //   转向    usedTurns ∈ turnOptions
    // 全都是"实际用量落在允许范围里"，也就是用户说的**合法性审查**。
    const usedTurns = plan.turnAllowance - plan.turnsRemaining
    const turnOk = profile.turnOptions.length
        ? profile.turnOptions.includes(usedTurns)
        : usedTurns === 0

    return profile.movementOptions.includes(used) && turnOk
}
function boundary(plan, context) {
    return resolveBoundaryStep(copy(plan.position), plan.heading, context.boundaryRule ?? "forbidden", { ...context, aircraftId: plan.aircraftId, aircraftTypeId: plan.aircraftTypeId })
}
function boundaryDirection(plan, direction, context) {
    return resolveBoundaryStep(copy(plan.position), direction, context.boundaryRule ?? "forbidden", { ...context, aircraftId: plan.aircraftId, aircraftTypeId: plan.aircraftTypeId })
}
// ---------------------------------------------------------------------------
// 计划还能不能做完（规则 10.3(4)）
//
//   规则：「转向之后必须先直飞 1 格，才能再转下一次」
//   所以每一次转向都要先有一次前进垫着 —— 除非**刚刚已经飞过那一格**
//   （hasMovedSinceLastTurn 为真时，下一次转向不用再飞）。
//
//   于是：
//       还需要 T 次转向
//       刚飞过 ? 需要 T-1 次前进 : 需要 T 次前进
//       可行 ⟺ 剩余移动力 >= 需要的次数
//
//   为什么必须有这个判定：转向本身不消耗移动力，但如果玩家把移动力
//   全花在第一次转向**之前**，就再也凑不出"转向之间的那一格"了 ——
//   计划永远结束不了，界面上只剩一句「没有合法行动；等待规则裁定。」
//   那是个死局 ✗（实战里 #10182 就是这么卡住的）
// ---------------------------------------------------------------------------
function requiredForwardMoves(plan) {
    const turns = Number.isInteger(plan.turnsRemaining) ? plan.turnsRemaining : 0
    if (turns <= 0) return 0
    // ★ 第一次转向不用垫前进 —— 只要现在**就能转**（还没在同一格转过），
    //   那一次是白给的，剩下 T-1 次才各自需要一次直飞垫着。
    //
    //   原来一律按 hasMovedSinceLastTurn 算（不能转就要 T 次前进），
    //   结果把"下一步正好可以转向"的局面也判成死路 ✗ ——
    //   实测：第一次锡德拉湾空战跑到第 60 步就被自己拦住了，
    //   而当时玩家明明还能正常转向。
    const canTurnNow = plan.turnDirection && plan.turnDirection !== "none" &&
        !(Array.isArray(plan.turnedHexes) && plan.turnedHexes.includes(key(plan.position)))
    const freeFirst = plan.hasMovedSinceLastTurn || canTurnNow
    return freeFirst ? turns - 1 : turns
}

function canStillFinish(plan) {
    if (plan.completed || plan.exited || plan.crashed) return true
    return (plan.movementRemaining || 0) >= requiredForwardMoves(plan)
}

// 「除了结束以外，一个动作都做不了」吗？—— 也就是骑在地图边界上、机头朝外，
// 而前进、左右侧舵滚转、回旋**全部**被挡住。
//
// 规则 10.0(2) 要求把移动力消耗完，可这种局面下一点都花不掉：计划永远完不成，
// 整局卡在这一步（实测：剧本 10 把飞机停在 A2918 朝南，界面上只剩一个"撤销"）。
// 规则书没写这种情况（实物上玩家会改选带回旋额度的状态），但引擎不能把人锁死，
// 所以这种**唯一**的局面下允许原地结束这次移动。
function isBoundaryStuck(plan, context = {}) {
    if (!plan || plan.completed || plan.exited || plan.crashed) return false
    if ((plan.movementRemaining || 0) <= 0) return false
    if (boundary(plan, context).allowed) return false
    if (special.canUseRudderRoll({ status: "normal", damageState: plan.damageState || "normal" }, plan)) {
        if (boundaryDirection(plan, geometry.turnLeft(plan.heading), context).allowed) return false
        if (boundaryDirection(plan, geometry.turnRight(plan.heading), context).allowed) return false
    }
    const canTurnNow = plan.turnDirection && plan.turnDirection !== "none" && plan.turnsRemaining > 0 &&
        plan.hasMovedSinceLastTurn && !(Array.isArray(plan.turnedHexes) && plan.turnedHexes.includes(key(plan.position)))
    if (canTurnNow) return false
    return true
}

function getLegalFlightActions(plan, context = {}) {
    const validation = validateFlightPlan(plan)
    if (!validation.valid) return { status: "invalid", actions: [], reason: validation.errors.join("; ") }
    if (plan.completed || plan.exited || plan.crashed) return { status: plan.crashed ? "crashed" : "completed", actions: [], reason: null }
    const actions = []
    if (plan.movementRemaining > 0 && boundary(plan, context).allowed) actions.push({ type: "move_forward" })
    if (plan.movementRemaining > 0 && special.canUseRudderRoll({ status: "normal", damageState: plan.damageState || "normal" }, plan)) {
        if (boundaryDirection(plan, geometry.turnLeft(plan.heading), context).allowed) actions.push({ type: "rudder_roll_left" })
        if (boundaryDirection(plan, geometry.turnRight(plan.heading), context).allowed) actions.push({ type: "rudder_roll_right" })
    }
    if (plan.turnDirection !== "none" && plan.turnsRemaining > 0 && plan.hasMovedSinceLastTurn && !plan.turnedHexes.includes(key(plan.position)))
        actions.push({ type: "turn_" + plan.turnDirection })
    // 高度变化：还有额度、且这一步不越界时可以随时插进来（规则 10.1(2)）
    if (plan.altitudeRemaining !== 0) {
        const step = plan.altitudeRemaining > 0 ? 1 : -1
        const next = plan.altitude + step
        if (next >= limits.min && next <= limits.max) actions.push({ type: "altitude_change" })
    }
    if (canFinishFlightPlan(plan)) actions.push({ type: "finish" })
    // ★ 兜底出口：只在"真的一点都动不了"时给。见 isBoundaryStuck 的说明。
    else if (actions.length === 0 && isBoundaryStuck(plan, context)) actions.push({ type: "finish" })
    if (actions.length) return { status: "active", actions, reason: null }
    // 说清楚为什么没动作 —— 原来只有一句 "allowances_unsatisfied"，
    // 界面上玩家看到的是「没有合法行动；等待规则裁定。」根本不知道卡在哪 ✗
    const reason = !canStillFinish(plan)
        ? "plan_unfinishable:turns_remaining=" + plan.turnsRemaining + ",movement_remaining=" + plan.movementRemaining
        : (plan.movementRemaining > 0 && !boundary(plan, context).allowed) ? "boundary_forbidden" : "allowances_unsatisfied"
    return { status: "no_legal_actions", actions: [], reason }
}
function applyFlightAction(plan, action, context = {}) {
    // 抛错时把计划现场带上。之前只有一句 "position must be an axial coordinate object"，
    // 定位不到是哪架、哪个阶段、什么值 —— 光查这个就绕了好几轮。
    let legal
    try {
        legal = action && getLegalFlightActions(plan, context)
    } catch (error) {
        throw new RangeError(error.message + "（plan: pos=" + JSON.stringify(plan && plan.position)
            + " heading=" + (plan && plan.heading) + " state=" + (plan && plan.flightStateId)
            + " aircraft=" + (plan && plan.aircraftId) + "）")
    }
    requireValue(legal && legal.actions.some(a => a.type === action.type), "Illegal flight action: " + action?.type)

    // ★ 合法性审查：这一步做完之后，计划还走得完吗？
    //   走不完就不让走 —— 否则玩家会掉进一个**没有出口**的状态：
    //   转向还要 T 次，可"转向之间那一格"的前进额度已经用光，
    //   界面上只剩一句"没有合法行动" ✗
    //   宁可现在拦住并说清楚，也不要让人走进死局 ✓
    if (action.type === "move_forward" || action.type === "rudder_roll_left" || action.type === "rudder_roll_right") {
        const peek = copy(plan)
        peek.movementRemaining = (peek.movementRemaining || 0) - 1
        peek.hasMovedSinceLastTurn = true
        if (!canStillFinish(peek)) {
            throw new RangeError("这一步不能走：走完之后还需要 " + requiredForwardMoves(peek) +
                " 次直飞才能完成剩下的 " + peek.turnsRemaining + " 次转向，而移动力只剩 " + peek.movementRemaining +
                " 点。请先转向，或者改用步数更省的状态。")
        }
    }

    const next = copy(plan)
    if (action.type === "move_forward" || action.type === "rudder_roll_left" || action.type === "rudder_roll_right") {
        const direction = action.type === "move_forward" ? plan.heading : action.type === "rudder_roll_left" ? geometry.turnLeft(plan.heading) : geometry.turnRight(plan.heading)
        const step = boundaryDirection(plan, direction, context)
        next.lastEntryDirection = direction
        next.lastEntryHeading = direction
        next.position = step.position
        next.movementRemaining--
        next.hasMovedSinceLastTurn = true
        next.exited = step.exited
        next.completed = step.exited
        if (step.exited) next.exitEvent = { from: copy(plan.position), to: copy(step.position), heading: direction }
        if (action.type !== "move_forward") { next.usedRudderRoll = true; next.specialManeuver = "rudder_roll" }
    } else if (action.type === "altitude_change") {
        const step = plan.altitudeRemaining > 0 ? 1 : -1
        next.altitude = plan.altitude + step
        next.altitudeRemaining = plan.altitudeRemaining - step
    } else if (action.type === "finish") {
        // 记一笔：这一步是"边界卡死时的原地结束"，不是走完数值的正常结束。
        // 日志要说明白，否则玩家会以为自己少走了几步。
        if (isBoundaryStuck(plan, context)) next.boundaryStuck = true
        next.completed = true
        if (next.usedRudderRoll) { next.flightStateId = "level_straight"; next.selectedFlightStateId = "level_straight"; next.specialManeuverCompleted = true }
    }
    else {
        next.heading = action.type === "turn_left" ? geometry.turnLeft(plan.heading) : geometry.turnRight(plan.heading)
        next.turnsRemaining--
        next.hasMovedSinceLastTurn = false
        next.turnedHexes.push(key(plan.position))
    }
    next.lastAction = action.type
    next.visitedSteps.push({ type: action.type, position: copy(next.position), heading: next.heading, altitude: next.altitude })
    return next
}
module.exports = { requiredForwardMoves, canStillFinish, getFlightProfile, createFlightPlan, getLegalFlightActions, applyFlightAction, validateFlightPlan, canFinishFlightPlan, isBoundaryStuck }
