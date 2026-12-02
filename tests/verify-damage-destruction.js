"use strict"
const assert = require("assert")
const rules = require("../rules.js")
const state = require("../modules/flight-state.js")
const game = rules.setup(2, "Development Sandbox", {})
const damaged = game.aircraft[0]; damaged.damageState = "damaged"; damaged.status = "damaged"
const reachable = state.getReachableFlightStates(damaged.flightStateId, damaged, damaged.damageState).states
assert(reachable.length); for (const id of reachable) {
    const p = state.getFlightStatePosition(id)
    assert(p.rowIndex >= 1 && p.rowIndex <= 3 && p.columnIndex >= 1 && p.columnIndex <= 3)
}
game.aircraft[1].status = "destroyed"
assert.deepStrictEqual(rules._test.determineInitiativeOrder(game), [0])
game.aircraft[1].status = "exited"; game.aircraft[1].exited = true
assert.deepStrictEqual(rules._test.determineInitiativeOrder(game), [0])
console.log("verify-damage-destruction: damaged state restriction and destroyed/exited queue exclusion passed")
