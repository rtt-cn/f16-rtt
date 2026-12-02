"use strict"
const assert = require("assert")
const rules = require("../rules.js")

function choose(actions) {
    if (actions.skip_attack) return ["skip_attack", null]
    if (actions.skip_gun_attack) return ["skip_gun_attack", null]
    if (actions.flight_state) return ["flight_state", actions.flight_state.includes("level_straight") ? "level_straight" : actions.flight_state[0]]
    for (const name of ["movement_value", "altitude_change", "turn_value"])
        if (actions[name]) return [name, actions[name][0]]
    if (actions.move_forward) return ["move_forward", null]
    // 高度额度也要消耗完（规则 10.0(2)），否则 finish_move 不会出现
    if (actions.altitude_step) return ["altitude_step", null]
    if (actions.finish_move) return ["finish_move", null]
    for (const name of ["turn_left", "turn_right"])
        if (actions[name]) return [name, null]
    throw new Error("No deterministic action")
}
function step(game) {
    const view = rules.view(game, game.active)
    assert(view.actions, `deadlock at turn ${game.turn}/${game.phase}`)
    const [verb, noun] = choose(view.actions)
    rules.action(game, game.active, verb, noun)
    assert.doesNotThrow(() => JSON.stringify(game))
}

const a = rules.setup(1, "Development Sandbox", {})
const b = rules.setup(999, "Development Sandbox", {})
assert.deepStrictEqual(a.aircraft, b.aircraft)
assert.equal(a.phase, "choose_flight_state")
assert.deepStrictEqual(a.initiativeOrder, [0, 1])
assert.equal(a.active, "Blue")
const originalOrder = [...a.initiativeOrder]
a.aircraft[0].altitude = 30
assert.deepStrictEqual(a.initiativeOrder, originalOrder, "current queue must stay fixed")
assert.deepStrictEqual(rules._test.determineInitiativeOrder(a), [1, 0], "fresh order uses new altitude")
a.aircraft[0].altitude = a.aircraft[1].altitude
assert.deepStrictEqual(rules._test.determineInitiativeOrder(a), [0, 1], "Blue wins equal-altitude tie")
a.aircraft[0].altitude = 30
while (a.turn === 1) step(a)
assert.deepStrictEqual(a.initiativeOrder, [1, 0], "next turn recomputes order from final heights")

const game = rules.setup(42, "Development Sandbox", {})
const completed = { 1: new Set(), 2: new Set(), 3: new Set(), 4: new Set(), 5: new Set() }
let logCursor = 0, steps = 0
while (game.turn <= 5 && steps++ < 1000) {
    const turnBefore = game.turn
    step(game)
    for (; logCursor < game.log.length; logCursor++) {
        // 日志前缀 [move] 是前端用来分栏的标记，见 rules.js 的 commitPlan
        // ★ 日志里的编号是**给玩家看的**，从 1 开始（面板是"蓝1 蓝2 红3 红4"）。
        //   unit.id 本身是 0 起，日志以前直接用 id 打成了 "Blue #0"，
        //   和面板对不上 —— 2026-10-15 统一成 id + 1，所以这里解析到的也是 1 起的。
        const m = game.log[logCursor].match(/^\[move\](Blue|Red) #(\d+) /)
        if (m) completed[turnBefore]?.add(Number(m[2]))
    }
}
assert.equal(game.turn, 6)
assert(steps < 1000)
for (let turn = 1; turn <= 5; turn++) assert.deepStrictEqual([...completed[turn]].sort(), [1, 2])
assert.equal(game.phase, "choose_flight_state")
console.log(`verify-rtt-turn-cycle: 5 complete turns, ${steps} deterministic actions, no deadlock`)
