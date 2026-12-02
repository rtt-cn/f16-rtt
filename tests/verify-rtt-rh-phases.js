"use strict"
const assert=require("assert")
const rules=require("../rules.js")
const geometry=require("../modules/map-geometry.js")
function armed(){const g=rules.setup(71,"Development Sandbox",{}),a=g.aircraft[0],t=g.aircraft[1];a.position=geometry.paperHexToLogical(1,"1510");a.heading=0;a.altitude=10;t.position=a.position;for(let i=0;i<4;i++)t.position=geometry.neighbor(t.position,0);t.altitude=10;a.weapons.rh={family:"us_mature",quantity:3};a.ammo.rh=3;return {g,a,t}}
let {g,a,t}=armed();g.phase=g.state="rh_launch";g.currentAircraftId=a.id;g.active=a.owner;g.rhLaunchQueue=[a.id]
const launchedTurn=g.turn, seed=g.seed;rules.action(g,a.owner,"rh_target",t.id)
assert.equal(g.rhGuidance[0].launchedTurn,launchedTurn);assert.equal(g.seed,seed,"launch must not roll")
g.initiativeOrder=[a.id,t.id];g.phase=g.state="rh_resolution";g.rhResolutionQueue=[a.id];g.currentAircraftId=a.id;g.active=a.owner;a.attackUsedThisTurn=false
const viewSeed=g.seed;rules.view(g,a.owner);assert.equal(g.seed,viewSeed,"view must not roll")
rules.action(g,a.owner,"resolve_rh");assert.notEqual(g.seed,viewSeed);assert.equal(g.rhGuidance.length,0);assert.equal(g.rhHistory.length,1);assert.equal(g.flags.seal_undo_at>=0,true)

;({g,a,t}=armed());g.turn=2;g.rhGuidance=[{id:"rh-1",launcherId:a.id,targetId:t.id,missileFamily:"us_mature",launchedTurn:1,status:"guiding"}];t.position=geometry.neighbor(a.position,3);g.initiativeOrder=[a.id,t.id]
const cancelSeed=g.seed;rules._test.beginRhResolutionPhase(g);assert.equal(g.phase,"rh_resolution")
rules.action(g,a.owner,"resolve_rh");assert.equal(g.seed,cancelSeed,"invalid geometry must not roll");assert.equal(g.rhHistory.at(-1).status,"cancelled")
assert(["rh_launch","choose_flight_state"].includes(g.phase))

for (const [dice, expected] of [[[1,1],"hit"],[[6,6],"missed"]]) {
    ;({g,a,t}=armed()); g.turn=2; g.rhHistory=[]
    g.rhGuidance=[{id:"rh-1",launcherId:a.id,targetId:t.id,missileFamily:"us_mature",launchedTurn:1,status:"guiding"}]
    rules._test.resolveRhGuidance(g,"rh-1",dice)
    assert.equal(g.rhHistory.at(-1).status,expected)
    assert.equal(t.status,expected==="hit"?"destroyed":"normal")
}

;({g,a,t}=armed()); g.turn=2; a.status="destroyed"; g.rhGuidance=[{id:"rh-1",launcherId:a.id,targetId:t.id,missileFamily:"us_mature",launchedTurn:1,status:"guiding"}]; g.initiativeOrder=[t.id]
rules._test.beginRhResolutionPhase(g); assert.equal(g.rhGuidance.length,0); assert.equal(g.rhHistory.at(-1).reason,"launcher_unavailable")
console.log("verify-rtt-rh-phases: resolution precedes launch, seeded roll, clear undo and automatic cancellation passed")
