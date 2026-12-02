"use strict"
const assert=require("assert")
const rules=require("../rules.js")
const geometry=require("../modules/map-geometry.js")
function fixture(enabled=true){const g=rules.setup(0,"Development Sandbox",{optionalRadarRules:enabled}), locker=g.aircraft[1],target=g.aircraft[0];locker.position=geometry.paperHexToLogical(1,"1510");locker.heading=0;locker.altitude=10;target.position=geometry.neighbor(locker.position,0);target.altitude=10;locker.weapons.rh={family:"ussr",quantity:2};locker.ammo.rh=2;g.phase=g.state="rh_launch";g.currentAircraftId=locker.id;g.active=locker.owner;g.rhLaunchQueue=[locker.id];return {g,locker,target}}
let {g,locker,target}=fixture(false)
assert.deepStrictEqual(rules.getLegalRhTargets(g,locker.id),[target.id],"base rules remain automatic")
assert(!rules.view(g,locker.owner).actions.radar_target)
;({g,locker,target}=fixture(true))
assert.deepStrictEqual(rules.getLegalRhTargets(g,locker.id),[]);assert.equal(rules.validateRhLaunch(g,locker.id,target.id).reason,"target_not_radar_locked")
let view=rules.view(g,locker.owner);assert.deepStrictEqual(view.actions.radar_target,[target.id]);assert.equal(view.optionalRadarRules,true)
assert.equal(rules.view(g,target.owner).actions,null);assert.throws(()=>rules.action(g,target.owner,"radar_target",target.id))
rules.action(g,locker.owner,"radar_target",target.id)
assert.equal(g.radarLocks.length,1);assert.equal(g.radarLocks[0].owner,locker.owner)
assert.deepStrictEqual(rules.view(g,locker.owner).actions.rh_target,[target.id])
assert.doesNotThrow(()=>JSON.stringify(g));const isolated=rules.view(g,locker.owner);isolated.radarLocks.length=0;assert.equal(g.radarLocks.length,1)

const friend={...g.radarLocks[0],id:"radar-friend",lockerId:99};g.radarLocks=[friend]
assert.equal(rules.validateRhLaunch(g,locker.id,target.id).reason,"target_not_radar_locked","friendly lock cannot substitute")
console.log("verify-rtt-radar-actions: option compatibility, authority, own-lock RH gate and view isolation passed")
