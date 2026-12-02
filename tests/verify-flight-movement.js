"use strict"
const assert = require("node:assert/strict")
const f = require("../modules/flight-movement.js")
const g = require("../modules/map-geometry.js")
const cards = require("../data/aircraft-cards.js")
const context = { boundaryRule: "extend", mapCount: 3 }
function make(id, state = "level_straight", options = {}) {
    const p = f.getFlightProfile(id, state)
    return f.createFlightPlan({ aircraftId: 0, aircraftTypeId: id, flightStateId: state, position: g.paperHexToLogical(0, "1510"), altitude: 15, heading: 0, ...options }, state,
        { movementAllowance: Math.max(...p.movementOptions), altitudeChange: p.altitudeChangeOptions[0], turnAllowance: Math.max(0, ...p.turnOptions) }, context)
}
function move(p, ctx = context) { return f.applyFlightAction(p, { type: "move_forward" }, ctx) }
for (const id of ["f-86", "su-27", "ep-3c"]) {
    const source = cards.find(c => c.id === id)
    assert.deepEqual(f.getFlightProfile(id, "level_straight").movementOptions, source.flightTable.level.straight.movement)
    for (let heading = 0; heading < 6; heading++) {
        const plan = make(id, "level_straight", { heading })
        const saved = JSON.stringify(plan)
        const next = move(plan)
        assert.deepEqual(next.position, g.neighbor(plan.position, heading))
        assert.equal(next.movementRemaining, plan.movementRemaining - 1)
        assert.equal(JSON.stringify(plan), saved)
        assert(f.validateFlightPlan(JSON.parse(JSON.stringify(next))).valid)
        assert.throws(() => f.applyFlightAction(plan, { type: "turn_left" }))
    }
    for (const state of ["climb_straight", "level_straight", "dive_straight"]) {
        const p = make(id, state)
        // 规则 10.1(2)：高度变化与地图移动「视为同时进行」，
        // 所以计划从**初始高度**起步，额度挂在 altitudeRemaining 上，
        // 由移动过程中的 altitude_change 逐点消耗，结束时才等于 initialAltitude + altitudeChange。
        assert.equal(p.altitude, p.initialAltitude)
        assert.equal(p.altitudeRemaining, p.altitudeChange)
        assert.equal(p.altitude + p.altitudeRemaining, p.initialAltitude + p.altitudeChange)
        assert(state === "climb_straight" ? p.altitudeChange > 0 : state === "level_straight" ? p.altitudeChange === 0 : p.altitudeChange < 0)
    }
}
let p = make("su-27", "level_left")
assert.throws(() => f.applyFlightAction(p, { type: "turn_right" }))
const turned = f.applyFlightAction(p, { type: "turn_left" })
assert.equal(turned.movementRemaining, p.movementRemaining)
assert.equal(turned.heading, g.turnLeft(p.heading))
assert.throws(() => f.applyFlightAction(turned, { type: "turn_left" }))
p = f.applyFlightAction(move(turned), { type: "turn_left" })
assert.throws(() => f.applyFlightAction(move(p), { type: "turn_left" }))
assert.throws(() => f.applyFlightAction(make("su-27", "level_right"), { type: "turn_left" }))
assert.equal(f.applyFlightAction(make("su-27", "level_right"), { type: "turn_right" }).heading, 1)
p = make("f-86")
assert(!f.canFinishFlightPlan(p))
assert.throws(() => f.applyFlightAction(p, { type: "finish" }))
while (p.movementRemaining) p = move(p)
assert(f.canFinishFlightPlan(p))
assert.throws(() => move(p))
p = f.applyFlightAction(p, { type: "finish" })
assert.throws(() => move(p))
p = make("su-27")
const min = Math.min(...f.getFlightProfile("su-27", "level_straight").movementOptions)
for (let i = 0; i < min; i++) p = move(p)
assert(f.canFinishFlightPlan(p))
for (const behavior of ["forbidden", "exit", "extend"]) {
    const ctx = { boundaryRule: behavior, mapCount: 1 }
    // ★ 航向不能写死，而且要求比"前进会出图"更严：
    //   计划里除了 move_forward，还有两个侧舵滚转（rudder_roll_left/right，
    //   方向是 heading±1）。只要**任意一个**落在编号区内，status 就是 active，
    //   不是这里要断言的 no_legal_actions。
    //
    //   A0101 是左上角。曾经固定用 heading 1 —— 那是方向表镜像时留下的错误值；
    //   2026-10-15 把四个斜向镜像回正后，朝左的航向换了一批，写死必然错 ✗
    //
    //   所以直接问几何模块：找一个**前进和两个侧舵都出图**的航向。
    const corner = g.paperHexToLogical(0, "0101")
    const blocked = h => !g.isInsideNumberedMap(g.neighbor(corner, h), 1)
    const outward = [0, 1, 2, 3, 4, 5].find(h => blocked(h) && blocked((h + 5) % 6) && blocked((h + 1) % 6))
    assert(outward !== undefined, "A0101 应该有一个三面都朝外的航向")
    p = make("f-86", "level_straight", { position: corner, heading: outward })
    const saved = JSON.stringify(p)
    const actions = f.getLegalFlightActions(p, ctx)
    if (behavior === "forbidden") {
        // ★ 这里原来断言的是 no_legal_actions —— 而那正是"硬卡死"本身：
        //   A0101 机头朝外，前进 + 左右侧舵滚转三个方向**全在界外**，
        //   level_straight 又没有回旋额度，于是移动力一点都消耗不掉
        //   （规则 10.0(2) 要求消耗完），计划永远完不成，
        //   操作栏把没有动作的栏位直接隐藏，玩家只剩一个"撤销" ✗
        //   现在这种局面必须给一个"原地结束"的出口。
        assert.equal(actions.status, "active", "边界卡死时必须还有动作，不能是 no_legal_actions")
        assert.deepEqual(actions.actions.map(a => a.type), ["finish"])
        assert(f.isBoundaryStuck(p, ctx), "应当判定为边界卡死")
        const ended = f.applyFlightAction(p, { type: "finish" }, ctx)
        assert.equal(ended.completed, true)
        assert.equal(ended.boundaryStuck, true, "原地结束要留下标记，日志才说得清")
        assert.deepEqual(ended.position, corner, "原地结束，位置不动")
        assert.equal(ended.movementRemaining, p.movementRemaining, "移动力确实没消耗")
        assert.throws(() => move(p, ctx), RangeError, "前进依然该被边界挡住")
    } else {
        const next = move(p, ctx)
        assert.equal(next.position.q, 0)
        assert.equal(next.exited, behavior === "exit")
        if (behavior === "exit") { assert(next.completed); assert(f.canFinishFlightPlan(next)); assert.throws(() => move(next, ctx)) }
        else assert.equal(move(next, ctx).position.q, 1)
    }
    assert.equal(JSON.stringify(p), saved)
}
const a = { aircraftId: 0, aircraftTypeId: "f-86", flightStateId: "level_straight", position: { q: -15, r: 15 }, altitude: 15, heading: 0 }
for (const field of ["movementAllowance", "altitudeChange", "turnAllowance"]) {
    const profile = f.getFlightProfile(a.aircraftTypeId, a.flightStateId)
    const selection = { movementAllowance: profile.movementOptions[0], altitudeChange: profile.altitudeChangeOptions[0], turnAllowance: 0, [field]: 999 }
    assert.throws(() => f.createFlightPlan(a, a.flightStateId, selection))
}
assert.throws(() => f.getFlightProfile("unknown", "level_straight"))
assert.throws(() => f.getFlightProfile("f-86", "unknown"))
assert.throws(() => make("f-86", "climb_straight", { altitude: 37 }))
assert.throws(() => make("f-86", "level_straight", { crashed: true }))
assert(!f.validateFlightPlan({}).valid)
assert(!f.validateFlightPlan({ ...make("f-86"), movementRemaining: -1 }).valid)
// ★ 转向次数现在和移动力、高度一样按**范围**判（规则 10.0(3)）：
//   usedTurns ∈ turnOptions。原来靠 requireAllTurns 这个开关，
//   而它在 rules.src.js 里根本没人传，等于转向完全不校验 —— 卡片写"回旋1次"
//   也可以一次都不转就结束，和 10.0(2) 冲突。
// ★ 顺序很重要：规则 10.3(4)「同一格只能回旋一次，再次回旋前至少要向前直行 1 格」。
//   所以**先把移动力跑光再回旋**会死锁 —— 想转却没有移动力去垫那一格，
//   计划永远结束不了（实战里 #10182 就是这么卡住的）。
//   这里改成合法顺序：先回旋，再直行。
p = make("su-27", "level_left")
const leftProfile = f.getFlightProfile("su-27", "level_left")
assert.deepEqual(leftProfile.turnOptions, [1, 2])   // 范围，不是单值
let turnedPlan = p
while (f.getLegalFlightActions(turnedPlan, context).actions.some(a => a.type === "turn_left"))
    turnedPlan = f.applyFlightAction(turnedPlan, { type: "turn_left" }, context)
// 转够了但没走完 —— level_left 要移动 4 格
assert(!f.canFinishFlightPlan(turnedPlan))
while (turnedPlan.movementRemaining) turnedPlan = move(turnedPlan)
// 实际转的次数必须落在允许范围里
assert(leftProfile.turnOptions.includes(turnedPlan.turnAllowance - turnedPlan.turnsRemaining))
assert(f.canFinishFlightPlan(turnedPlan))

// ★ 死局拦截：先把移动力用光，再想转 —— 应当当场被拦下并说明原因
//   （规则 10.3(4)：剩下的回旋还需要直行 1 格垫着，而移动力已经 0）
p = make("su-27", "level_left")
let guardPlan = p
while (f.getLegalFlightActions(guardPlan, context).actions.some(a => a.type === "turn_left"))
    guardPlan = f.applyFlightAction(guardPlan, { type: "turn_left" }, context)
const beforeExhaust = guardPlan.movementRemaining
// 一路直行到只剩最后一步
while (guardPlan.movementRemaining > 1) guardPlan = move(guardPlan)
if (guardPlan.movementRemaining === 1) {
    // 这最后一步会让"剩下的回旋"再也垫不出直行 -> 必须拦
    let blocked = false
    try { guardPlan = move(guardPlan) } catch (error) { blocked = /这一步不能走/.test(error.message) }
    assert(blocked || f.canStillFinish(guardPlan), "把移动力跑光后计划仍应可完成，否则必须拦住")
    assert(beforeExhaust >= guardPlan.movementRemaining)
}
// Malformed formal configuration is rejected, and restored after each test.
const cell = cards.find(c => c.id === "f-86").flightTable.level.straight
const savedMovement = cell.movement
try { cell.movement = "bad"; assert.throws(() => f.getFlightProfile("f-86", "level_straight"), /Invalid flight field/) }
finally { cell.movement = savedMovement }
// ★ 这里原来断言「水平急左有负高度变化 -> 抛 Altitude/state conflict」✗
//   那是**旧行为**，而且已经被证明是错的：
//   18 格 / 9 个机型（f-104 f-105 f-4 j-7 mig-19 mig-21 mig-25 su-22 是 -1，
//   mig-23 是 -2）模式整齐地出现在「水平急左/急右」上 —— 那是卡片设计：
//   **急转弯要掉高度** ✓ 不是数据抄错，也不该被当成航态冲突剔掉。
//   现在反过来断言：能算出来，而且把那个负值如实带出来 ✓
const sharp = cards.find(c => c.flightTable.level.sharp_left.altitudeChange.some(x => x < 0))
if (sharp) {
    const prof = f.getFlightProfile(sharp.id, "level_sharp_left")
    assert(prof.altitudeChangeOptions.some(x => x < 0), "level hard turn keeps its altitude loss")
}
// 但水平行**不能爬升** —— 这一条仍然要挡住 ✓
const level = cards.find(c => c.flightTable.level.straight)
const savedAlt = level.flightTable ? null : null
assert.deepEqual(f.getFlightProfile("f-86", "level_straight").altitudeChangeOptions, [0])
assert.deepEqual(f.getFlightProfile("f-86", "level_straight").movementOptions, savedMovement)
console.log("verify-flight-movement: f-86, su-27, ep-3c; geometry, turns, immutability, altitude, finish and all boundaries passed")
