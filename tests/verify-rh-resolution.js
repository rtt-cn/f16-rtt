"use strict"
const assert=require("assert")
const rh=require("../modules/rh-missile.js")
const geometry=require("../modules/map-geometry.js")
function f(range=4,heading=0){const p=geometry.paperHexToLogical(1,"1510"),g={turn:2,aircraft:[{id:1,owner:"Red",position:p,heading,altitude:10,status:"normal"},{id:2,owner:"Blue",position:p,heading:3,altitude:10,status:"normal"}]};for(let i=0;i<range;i++)g.aircraft[1].position=geometry.neighbor(g.aircraft[1].position,heading);return {game:g,guidance:{id:"rh-1",launcherId:1,targetId:2,missileFamily:"ussr",launchedTurn:1,status:"guiding"}}}
for(const range of [1,2,3]) assert.equal(rh.validateRhResolution(f(range).game,f(range).guidance).reason,"range")
for(const range of [4,6,7,9,10,12,13,15,16,20,21,25,26,30,31,40]) assert(Number.isInteger(rh.validateRhResolution(f(range).game,f(range).guidance).threshold),`range ${range}`)
let x=f(4); x.game.aircraft[1].altitude=14; assert.equal(rh.validateRhResolution(x.game,x.guidance).reason,"altitude")
x=f(4); x.game.aircraft[1].position=geometry.neighbor(x.game.aircraft[0].position,3); assert.equal(rh.validateRhResolution(x.game,x.guidance).reason,"aspect")
for(let h=0;h<6;h++) assert.equal(rh.validateRhResolution(f(4,h).game,f(4,h).guidance).valid,true)
assert.equal(rh.resolveRhRoll(7,6),"destroyed"); assert.equal(rh.resolveRhRoll(7,7),"destroyed"); assert.equal(rh.resolveRhRoll(7,8),"miss")
console.log("verify-rh-resolution: current geometry, all range bands, six headings and threshold outcomes passed")
