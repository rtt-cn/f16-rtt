"use strict"
const assert = require("assert")
const rules = require("../rules.js")
const geometry = require("../modules/map-geometry.js")
const game = rules.setup(41, "Development Sandbox", {})
const launcher = game.aircraft[0], target = game.aircraft[1]
launcher.position = geometry.paperHexToLogical(1, "1510"); launcher.heading = 0; launcher.altitude = 10
target.position = launcher.position; for(let i=0;i<6;i++) target.position=geometry.neighbor(target.position,0); target.altitude=10
launcher.weapons.rh={family:"us_mature",quantity:2}; launcher.ammo.rh=2
game.phase=game.state="rh_launch"; game.currentAircraftId=launcher.id; game.active=launcher.owner; game.rhLaunchQueue=[launcher.id]
const seed=game.seed
const launchTurn=game.turn
rules.action(game, launcher.owner, "rh_target", target.id)
assert.equal(launcher.ammo.rh,1); assert.equal(game.seed,seed); assert.equal(game.rhGuidance.length,1)
assert.equal(game.rhGuidance[0].launchedTurn,launchTurn); assert.equal(launcher.attackTypeUsed,null, "new turn resets attack marker")
assert.equal(rules.isAircraftGuiding(game,launcher.id),true)
assert.doesNotThrow(()=>JSON.stringify(game)); assert.doesNotThrow(()=>JSON.stringify(rules.view(game,game.active)))

const abortGame=rules.setup(43,"Development Sandbox",{}), a=abortGame.aircraft[0], t=abortGame.aircraft[1]
a.position=geometry.paperHexToLogical(1,"1510"); t.position=geometry.neighbor(a.position,0); a.heading=0
a.weapons.rh={family:"us_early",quantity:1}; a.ammo.rh=0
abortGame.rhGuidance=[{id:"rh-1",launcherId:a.id,targetId:t.id,missileFamily:"us_early",launchedTurn:abortGame.turn-1,status:"guiding",endedTurn:null,reason:null}]
abortGame.phase=abortGame.state="post_move_attack"; abortGame.currentAircraftId=a.id; abortGame.active=a.owner; a.readyForAttack=false; a.attackUsedThisTurn=false
assert.equal(rules.validateGunAttack(abortGame,a.id,t.id).reason,"guiding_rh")
assert.equal(rules.validateHsAttack(abortGame,a.id,t.id).reason,"guiding_rh")
assert.equal(rules.canAbortRhGuidance(abortGame,a.owner,a.id),true)
rules.action(abortGame,a.owner,"abort_rh_guidance")
assert.equal(abortGame.rhGuidance.length,0); assert.equal(abortGame.rhHistory.at(-1).status,"aborted"); assert.equal(a.ammo.rh,0)
console.log("verify-rh-guidance: launch is deferred, serializable guidance and abort without refund passed")
