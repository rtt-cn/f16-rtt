"use strict"
const assert = require("assert")
const rules = require("../rules.js")
const game = rules.setup(21, rules.default_scenario, {})
const deployments = [["0809", 3], ["1009", 3], ["2009", 3], ["2209", 3]]
for (const [hex, heading] of deployments) {
    rules.action(game, game.active, "deploy_hex", hex)
    rules.action(game, game.active, "deploy_heading", heading)
}
let steps = 0
while (game.state !== "game_over" && steps++ < 5000) {
    const view = rules.view(game, game.active)
    assert.doesNotThrow(() => JSON.stringify(game)); assert.doesNotThrow(() => JSON.stringify(view))
    const a = view.actions
    if (!a) console.log("DEADLOCK", JSON.stringify({ turn: game.turn, phase: game.phase, active: game.active,
        current: game.currentAircraftId, movement: view.movement, blocked: view.blocked, aircraft: view.aircraft }))
    assert(a, `deadlock ${game.turn}/${game.phase}`)
    let verb, noun = null
    if (a.skip_attack) verb = "skip_attack"
    else if (a.skip_gun_attack) verb = "skip_gun_attack"
    else if (a.flight_state) { verb = "flight_state"; noun = a.flight_state.includes("level_left") ? "level_left" : a.flight_state[0] }
    else if (a.movement_value) { verb = "movement_value"; noun = a.movement_value[0] }
    else if (a.altitude_change) { verb = "altitude_change"; noun = a.altitude_change[0] }
    else if (a.turn_value) { verb = "turn_value"; noun = a.turn_value[0] }
    else if (a.turn_left) verb = "turn_left"
    else if (a.move_forward) verb = "move_forward"
    else if (a.finish_move) verb = "finish_move"
    else throw new Error("No deterministic action")
    rules.action(game, game.active, verb, noun)
}
assert.equal(game.state, "game_over"); assert.equal(game.turn, 15); assert(steps < 5000)
assert.equal(game.result, "draw"); assert.deepStrictEqual(game.scores, { player1: 0, player2: 0 })
assert(!game.log.some(line => /回合 16 开始/.test(line)))
console.log(`verify-complete-game: deployed and completed 15 turns in ${steps} deterministic actions`)
