"use strict"
const assert = require("assert")
const rules = require("../rules.js")
const geometry = require("../modules/map-geometry.js")
const gun = require("../modules/gun-combat.js")
const game = rules.setup(1, "Development Sandbox", {})
const attacker = game.aircraft[0], target = game.aircraft[1]
attacker.readyForGunAttack = true; attacker.gunUsedThisTurn = false; attacker.gunAmmo = 10
target.altitude = attacker.altitude
for (let targetHeading = 0; targetHeading < 6; targetHeading++) {
    target.heading = targetHeading
    for (let relative = 0; relative < 6; relative++) {
        const direction = (targetHeading + relative) % 6
        attacker.position = geometry.neighbor(target.position, direction)
        const expected = relative === 0 ? "front" : relative === 3 ? "rear" :
            relative === 1 || relative === 5 ? "front_side" : "rear_side"
        assert.equal(gun.classifyGunAspect(game, 0, 1), expected)
    }
}
attacker.heading = 0; attacker.position = geometry.paperHexToLogical(1, "1510")
for (const range of [1, 2]) {
    target.position = attacker.position
    for (let n = 0; n < range; n++) target.position = geometry.neighbor(target.position, 0)
    target.heading = 0
    assert.equal(gun.getGunAttackGeometry(game, 0, 1).onForwardRay, true)
    attacker.gunClass = "B"
    assert.equal(gun.validateGunAttack(game, 0, 1).valid, true)
}
attacker.gunClass = "E"
target.position = geometry.neighbor(attacker.position, 1)
assert.equal(gun.validateGunAttack(game, 0, 1).reason, "not_forward_ray")
target.position = attacker.position; attacker.lastEntryHeading = 0; target.heading = 0
assert.equal(gun.classifyGunAspect(game, 0, 1), "rear")
attacker.heading = 4
assert.equal(gun.classifyGunAspect(game, 0, 1), "rear", "turn after entry must not change aspect")
attacker.lastEntryHeading = null
assert.equal(gun.validateGunAttack(game, 0, 1).reason, "unsupported_aspect")
attacker.position = geometry.paperHexToLogical(1, "1510"); attacker.heading = 0; attacker.lastEntryHeading = 0
target.heading = 3; target.position = attacker.position
for (let n = 0; n < 3; n++) target.position = geometry.neighbor(target.position, 0)
assert.equal(gun.validateGunAttack(game, 0, 1).reason, "range")
target.position = geometry.neighbor(attacker.position, 0); target.altitude = attacker.altitude + 2
assert.equal(gun.validateGunAttack(game, 0, 1).reason, "altitude")
target.altitude = attacker.altitude; target.owner = attacker.owner
assert.equal(gun.validateGunAttack(game, 0, 1).reason, "not_enemy")
target.owner = "Red"; target.status = "destroyed"
assert.equal(gun.validateGunAttack(game, 0, 1).reason, "aircraft_not_in_play")
target.status = "normal"; target.exited = true
assert.equal(gun.validateGunAttack(game, 0, 1).reason, "aircraft_not_in_play")
target.exited = false; attacker.readyForGunAttack = false
assert.equal(gun.validateGunAttack(game, 0, 1).reason, "not_attack_window")
attacker.readyForGunAttack = true; attacker.gunUsedThisTurn = true
assert.equal(gun.validateGunAttack(game, 0, 1).reason, "gun_already_used")
console.log("verify-gun-geometry: 36 rotated aspects, strict rays and same-hex entry heading passed")
