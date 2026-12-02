"use strict"
const assert = require("assert")
const rules = require("../rules.js")
const geometry = require("../modules/map-geometry.js")
const combat = require("../modules/combat.js")
const families = ["us_early", "us_mature", "ussr", "france"]
for (const family of families) assert(Number.isInteger(combat.getHsThreshold(family, 1)))
assert.equal(combat.getHsThreshold("us_early", 4), 7)
assert.equal(combat.getHsThreshold("us_early", 5), 5)
assert.equal(combat.getHsThreshold("us_early", 14), null)
assert.equal(combat.getHsThreshold("unknown", 1), null)
function prepared() {
    const g = rules.setup(13, "Development Sandbox", {}), a = g.aircraft[1], t = g.aircraft[0]
    a.position = geometry.paperHexToLogical(1, "1510"); a.heading = 0; t.position = geometry.neighbor(a.position, 0); t.heading = 0
    a.altitude = t.altitude = 12; a.weapons.hs = { family: "us_mature", quantity: 2 }; a.ammo.hs = 2
    a.readyForAttack = true; a.attackUsedThisTurn = false; g.undo = [{}]; return g
}
let g = prepared(), threshold = rules.validateHsAttack(g, 1, 0).threshold
let result = rules._test.fireHs(g, 1, 0, [1, 1])
assert.equal(result.result, "destroyed"); assert.equal(g.aircraft[0].status, "destroyed"); assert.equal(g.aircraft[1].ammo.hs, 1)
assert(!rules._test.determineInitiativeOrder(g).includes(0), "HS-destroyed target must be skipped")
assert.deepStrictEqual(g.undo, [])
g = prepared(); result = rules._test.fireHs(g, 1, 0, [3, threshold - 3])
assert.equal(result.roll, threshold); assert.equal(result.result, "destroyed")
g = prepared(); result = rules._test.fireHs(g, 1, 0, [6, 6])
assert.equal(result.result, "miss"); assert.equal(g.aircraft[1].ammo.hs, 1)
assert.equal(rules.validateHsAttack(g, 1, 0).reason, "attack_already_used")
g = prepared(); g.aircraft[1].ammo.hs = 0; assert.equal(rules.validateHsAttack(g, 1, 0).reason, "no_hs_ammo")
g = prepared(); g.aircraft[1].weapons.hs.family = null; assert.equal(rules.validateHsAttack(g, 1, 0).reason, "missing_hs_family")
const seededA = prepared(), seededB = prepared()
assert.deepStrictEqual(rules._test.fireHs(seededA, 1, 0), rules._test.fireHs(seededB, 1, 0))
console.log("verify-hs-combat: families, bands, nulls, hit/equal/miss, ammo and undo seal passed")
