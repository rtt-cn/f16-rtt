"use strict"
const assert = require("assert")
const rh = require("../modules/rh-missile.js")
const geometry = require("../modules/map-geometry.js")

function fixture() {
    const p = geometry.paperHexToLogical(1, "1510")
    const target = geometry.neighbor(geometry.neighbor(p, 0), 0)
    return { turn: 3, phase: "rh_launch", currentAircraftId: 1, nextRhGuidanceId: 1, rhGuidance: [], aircraft: [
        { id: 1, owner: "Red", position: p, heading: 0, altitude: 10, status: "normal", ammo: { rh: 2 }, weapons: { rh: { family: "ussr", quantity: 2 } }, attackUsedThisTurn: false },
        { id: 2, owner: "Blue", position: target, heading: 3, altitude: 13, status: "normal", ammo: { rh: 0 }, weapons: { rh: null } }
    ] }
}
let g = fixture()
assert.equal(rh.validateRhLaunch(g, 1, 2).valid, true)
assert.deepStrictEqual(rh.getLegalRhTargets(g, 1), [2])
assert.equal(rh.createRhGuidance(g, 1, 2).guidance.launchedTurn, 3)
assert.equal(g.aircraft[0].ammo.rh, 2, "pure creation must not consume ammo")
g.aircraft[1].position = g.aircraft[0].position; assert.equal(rh.validateRhLaunch(g, 1, 2).reason, "same_hex")
g = fixture(); g.aircraft[1].position = geometry.neighbor(g.aircraft[0].position, 3); assert.equal(rh.validateRhLaunch(g, 1, 2).reason, "target_not_front")
g = fixture(); g.aircraft[1].altitude = 14; assert.equal(rh.validateRhLaunch(g, 1, 2).reason, "altitude")
g = fixture(); g.aircraft[0].ammo.rh = 0; assert.equal(rh.validateRhLaunch(g, 1, 2).reason, "no_rh_ammo")
g = fixture(); g.aircraft[0].weapons.rh = null; assert.equal(rh.validateRhLaunch(g, 1, 2).reason, "missing_rh_family")
g = fixture(); g.aircraft[1].owner = "Red"; assert.equal(rh.validateRhLaunch(g, 1, 2).reason, "not_enemy")
g = fixture(); g.aircraft[1].status = "destroyed"; assert.equal(rh.validateRhLaunch(g, 1, 2).reason, "aircraft_not_in_play")
g = fixture(); g.aircraft[0].attackUsedThisTurn = true; assert.equal(rh.validateRhLaunch(g, 1, 2).reason, "attack_already_used")
g = fixture(); g.rhGuidance.push({ id:"rh-old",launcherId:1,targetId:2,missileFamily:"ussr",launchedTurn:2,status:"guiding" }); assert.equal(rh.validateRhLaunch(g, 1, 2).reason, "already_guiding")
assert.doesNotThrow(() => JSON.stringify(g))
console.log("verify-rh-launch: launch geometry, loadout, ownership and one-guidance limit passed")
