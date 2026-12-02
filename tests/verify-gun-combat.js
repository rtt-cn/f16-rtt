"use strict"
const assert = require("assert")
const rules = require("../rules.js")
function prepared() {
    const g = rules.setup(5, "Development Sandbox", {}), a = g.aircraft[0], t = g.aircraft[1]
    a.position = t.position; a.lastEntryHeading = 0; a.heading = 4; a.altitude = t.altitude
    a.readyForAttack = true; a.readyForGunAttack = true; a.attackUsedThisTurn = false; a.gunUsedThisTurn = false
    a.ammo.gun = 3; a.gunAmmo = 3
    t.heading = 0; t.status = "normal"; t.damageState = "normal"
    g.undo = [{x:1}]; g.rollback = [{x:1}]; g.rollback_state = [{x:1}]
    return g
}
let g = prepared(), check = rules.validateGunAttack(g, 0, 1)
assert(check.valid); assert.equal(check.geometry.range, 0); assert.equal(check.geometry.aspect, "rear")
let result = rules._test.fireGun(g, 0, 1, [3, 4])
assert.equal(result.result, "damaged"); assert.equal(g.aircraft[1].status, "damaged"); assert.equal(g.aircraft[0].ammo.gun, 2)
assert.deepStrictEqual(g.undo, []); assert.deepStrictEqual(g.rollback, [])
g.aircraft[0].attackUsedThisTurn = false; g.aircraft[0].gunUsedThisTurn = false; g.aircraft[0].readyForAttack = true; g.aircraft[0].readyForGunAttack = true
result = rules._test.fireGun(g, 0, 1, [3, 4])
assert.equal(result.result, "destroyed"); assert.equal(g.aircraft[1].status, "destroyed")
g = prepared(); result = rules._test.fireGun(g, 0, 1, [6, 6])
assert.equal(result.result, "miss"); assert.equal(g.aircraft[0].ammo.gun, 2)
g.aircraft[0].attackUsedThisTurn = false; g.aircraft[0].gunUsedThisTurn = false; g.aircraft[0].readyForAttack = true; g.aircraft[0].readyForGunAttack = true; g.aircraft[0].ammo.gun = 0; g.aircraft[0].gunAmmo = 0
assert.equal(rules.validateGunAttack(g, 0, 1).reason, "no_gun_ammo")
assert.equal(require("../modules/combat.js").getGunThreshold("E", "front", 1), null)
console.log("verify-gun-combat: miss, damage, second damage destruction, ammo and undo seal passed")
