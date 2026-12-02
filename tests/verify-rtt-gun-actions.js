"use strict"
const assert = require("assert")
const rules = require("../rules.js")
const geometry = require("../modules/map-geometry.js")
const game = rules.setup(11, "Development Sandbox", {})
function actFirst(name, preferred) {
    const v = rules.view(game, game.active), values = v.actions[name]
    assert(values, name); rules.action(game, game.active, name, preferred ?? (Array.isArray(values) ? values[0] : null))
}
actFirst("flight_state", "level_straight")
actFirst("flight_state", "level_straight")
if (rules.view(game, "Blue").actions.movement_value) actFirst("movement_value")
while (!rules.view(game, "Blue").actions.finish_move) actFirst("move_forward")
const plan = game.pendingFlightPlan, target = game.aircraft[1]
target.position = geometry.neighbor(plan.position, plan.heading); target.altitude = plan.altitude
target.heading = plan.heading
actFirst("finish_move")
assert.equal(game.phase, "post_move_attack")
let view = rules.view(game, "Blue")
assert.deepStrictEqual(view.actions.attack_weapon, ["gun"]); assert.equal(view.actions.skip_attack, 1)
assert.equal(rules.view(game, "Red").actions, null)
assert.throws(() => rules.action(game, "Red", "attack_weapon", "gun"))
assert.throws(() => rules.action(game, "Blue", "attack_weapon", "hs"))
const saved = JSON.stringify(game); rules.view(game, "Blue"); assert.equal(JSON.stringify(game), saved)
rules.action(game, "Blue", "attack_weapon", "gun")
assert.equal(game.phase, "choose_attack_target")
assert.throws(() => rules.action(game, "Blue", "attack_target", 999))
rules.action(game, "Blue", "skip_attack", null)
assert.equal(game.phase, "move_aircraft"); assert.equal(game.active, "Red")
assert.throws(() => rules.action(game, "Blue", "attack_target", 1))
console.log("verify-rtt-gun-actions: post-move window, authority, skip and no retroactive fire passed")
