"use strict"
const assert = require("assert")
const rules = require("../rules.js")

const game = rules.setup(7, "Development Sandbox", {})
assert.throws(() => rules.action(game, "Red", "flight_state", "level_straight"), /not this player's turn/)
assert.throws(() => rules.action(game, "Blue", "bogus", null), /not legal/)
assert.throws(() => rules.action(game, "Blue", "flight_state", "bogus"), /not offered/)
const before = game.aircraft[0].position
rules.action(game, "Blue", "flight_state", "level_straight")
assert.deepStrictEqual(game.aircraft[0].position, before, "state choice must not move")
assert.equal(game.active, "Red")
rules.action(game, "Red", "flight_state", "level_straight")
assert.equal(game.phase, "move_aircraft")
assert.equal(game.active, "Blue")
const movement = rules.view(game, "Blue").actions
assert(movement)
assert.throws(() => rules.action(game, "Blue", "move_forward", { position: { q: 999, r: 999 } }), /not legal|takes no argument/)
if (movement.movement_value) rules.action(game, "Blue", "movement_value", movement.movement_value[0])
let view = rules.view(game, "Blue")
assert(view.actions.move_forward)
const remaining = view.movement.movementRemaining
rules.action(game, "Blue", "move_forward", null)
view = rules.view(game, "Blue")
assert.equal(view.movement.movementRemaining, remaining - 1)
assert.throws(() => rules.action(game, "Red", "move_forward", null), /not this player's turn/)
console.log("verify-rtt-actions: ownership, phase, offered arguments and step resources passed")
