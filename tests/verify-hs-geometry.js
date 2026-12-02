"use strict"
const assert = require("assert")
const rules = require("../rules.js")
const geometry = require("../modules/map-geometry.js")
const game = rules.setup(3, "Development Sandbox", {})
const attacker = game.aircraft[1], target = game.aircraft[0]
attacker.weapons.hs = { family: "us_mature", quantity: 4 }; attacker.ammo.hs = 4
attacker.readyForAttack = true; attacker.attackUsedThisTurn = false; target.altitude = attacker.altitude
const origin = geometry.paperHexToLogical(1, "1510")
for (let heading = 0; heading < 6; heading++) {
    attacker.position = origin; attacker.heading = heading; target.heading = heading
    target.position = geometry.neighbor(origin, heading)
    const g = rules.getHsAttackGeometry(game, 1, 0)
    assert.equal(g.targetAspectFromAttacker, "front"); assert.equal(g.attackerAspectFromTarget, "rear")
    assert(rules.validateHsAttack(game, 1, 0).valid)
}
attacker.position = origin; attacker.heading = 0; target.heading = 0; target.position = origin
assert.equal(rules.validateHsAttack(game, 1, 0).reason, "same_hex")
target.position = geometry.neighbor(origin, 1)
assert.equal(rules.validateHsAttack(game, 1, 0).reason, "target_not_front")
target.position = geometry.neighbor(origin, 0); target.heading = 1
assert.equal(rules.validateHsAttack(game, 1, 0).reason, "attacker_not_rear")
target.heading = 0
for (const difference of [0, 1, 2]) { target.altitude = attacker.altitude + difference; assert(rules.validateHsAttack(game, 1, 0).valid) }
target.altitude = attacker.altitude + 3; assert.equal(rules.validateHsAttack(game, 1, 0).reason, "altitude")
console.log("verify-hs-geometry: six rotations, strict front/rear, same hex and altitude 0-3 passed")
