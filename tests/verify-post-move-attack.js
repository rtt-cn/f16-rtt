"use strict"
const assert = require("assert")
const rules = require("../rules.js")
const geometry = require("../modules/map-geometry.js")
function fixture(range = 1) {
    const g = rules.setup(17, "Development Sandbox", {}), a = g.aircraft[1], t = g.aircraft[0]
    a.position = geometry.paperHexToLogical(1, "1510"); a.heading = 0; t.position = a.position
    for (let n = 0; n < range; n++) t.position = geometry.neighbor(t.position, 0)
    t.heading = 0; a.altitude = t.altitude = 12
    a.weapons.hs = { family: "us_mature", quantity: 4 }; a.ammo.hs = 4
    a.readyForAttack = true; a.readyForGunAttack = true; a.attackUsedThisTurn = false; a.gunUsedThisTurn = false
    g.currentAircraftId = a.id; g.active = a.owner; g.phase = g.state = "post_move_attack"; g.pendingAttack = null; g.movementQueue = [a.id]
    return g
}
let g = fixture(1), weapons = rules._test.getAvailableAttackWeapons(g, 1)
assert.deepStrictEqual(weapons.sort(), ["gun", "hs"])
rules._test.fireGun(g, 1, 0, [6, 6])
assert.equal(rules.validateHsAttack(g, 1, 0).reason, "attack_already_used")
g = fixture(1); rules._test.fireHs(g, 1, 0, [6, 6])
assert.equal(rules.validateGunAttack(g, 1, 0).reason, "gun_already_used")
g = fixture(3); const before = JSON.stringify(g); const v = rules.view(g, g.active)
assert.deepStrictEqual(v.actions.attack_weapon, ["hs"]); assert.equal(JSON.stringify(g), before)
rules.action(g, "Red", "skip_attack", null); assert.notEqual(g.currentAircraftId, 1)
assert.throws(() => rules.action(g, "Red", "attack_weapon", "hs"))
console.log("verify-post-move-attack: weapon choice, mutual exclusion, skip, view purity and no retroactive attack passed")
