"use strict"
const assert = require("assert")
const rules = require("../rules.js")
const geometry = require("../modules/map-geometry.js")
const game = rules.setup(19, "Development Sandbox", {}), attacker = game.aircraft[1], target = game.aircraft[0]
attacker.position = geometry.paperHexToLogical(1, "1510"); attacker.heading = 0; target.position = attacker.position
for (let n = 0; n < 3; n++) target.position = geometry.neighbor(target.position, 0)
target.heading = 0; attacker.altitude = target.altitude = 12
attacker.weapons.hs = { family: "ussr", quantity: 2 }; attacker.ammo.hs = 2
attacker.readyForAttack = true; attacker.attackUsedThisTurn = false
game.currentAircraftId = 1; game.active = "Red"; game.phase = game.state = "post_move_attack"; game.movementQueue = [1]
const seed = game.seed; let view = rules.view(game, "Red")
assert.deepStrictEqual(view.actions.attack_weapon, ["hs"]); assert.equal(game.seed, seed)
assert.equal(rules.view(game, "Blue").actions, null)
assert.throws(() => rules.action(game, "Blue", "attack_weapon", "hs"))
assert.throws(() => rules.action(game, "Red", "attack_weapon", "rh"))
rules.action(game, "Red", "attack_weapon", "hs")
assert.deepStrictEqual(rules.view(game, "Red").actions.attack_target, [0])
assert.throws(() => rules.action(game, "Red", "attack_target", 999))
rules.action(game, "Red", "attack_target", 0)
assert.notEqual(game.seed, seed); assert.equal(attacker.ammo.hs, 1)
assert.doesNotThrow(() => JSON.stringify(game)); assert.doesNotThrow(() => JSON.stringify(rules.view(game, game.active)))
console.log("verify-rtt-hs-actions: authority, target validation, seeded roll and serializable state passed")
