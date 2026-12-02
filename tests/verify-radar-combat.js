"use strict"
const assert=require("assert")
const rules=require("../rules.js")
const geometry=require("../modules/map-geometry.js")
function gameWithLock(enabled){const g=rules.setup(5,"Development Sandbox",{optionalRadarRules:enabled}),a=g.aircraft[1],t=g.aircraft[0];a.position=geometry.paperHexToLogical(1,"1510");a.heading=0;t.position=geometry.neighbor(a.position,0);t.heading=0;a.altitude=t.altitude=10;a.readyForAttack=a.readyForGunAttack=true;a.attackUsedThisTurn=a.gunUsedThisTurn=false;a.ammo.gun=a.gunAmmo=2;g.radarLocks=[{id:"radar-1",lockerId:a.id,targetId:t.id,owner:a.owner,acquiredTurn:1,status:"locked"}];g.radarLockHistory=[];return {g,a,t}}
let {g,a,t}=gameWithLock(true), result=rules._test.fireGun(g,a.id,t.id,[3,3])
assert.equal(result.rawRoll,6);assert.equal(result.radarModifier,-1);assert.equal(result.roll,5)
;({g,a,t}=gameWithLock(false));result=rules._test.fireGun(g,a.id,t.id,[3,3]);assert.equal(result.radarModifier,0);assert.equal(result.roll,6)

;({g,a,t}=gameWithLock(true));t.exited=true;const cleaned=rules.cleanupRadarLocks(g);assert.equal(cleaned.removed.length,1);assert.equal(g.radarLocks.length,0)

;({g,a,t}=gameWithLock(true));t.position=a.position;for(let i=0;i<4;i++)t.position=geometry.neighbor(t.position,0)
g.turn=2;g.rhGuidance=[{id:"rh-1",launcherId:a.id,targetId:t.id,missileFamily:"ussr",launchedTurn:1,status:"guiding"}];g.rhHistory=[]
rules._test.resolveRhGuidance(g,"rh-1",[6,6]);assert.equal(g.rhHistory.at(-1).status,"missed");assert.equal(g.radarLocks.length,1,"valid radar lock survives RH resolution")
console.log("verify-radar-combat: own-lock gun modifier, disabled compatibility and invalid-lock cleanup passed")
