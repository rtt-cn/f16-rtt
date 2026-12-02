"use strict"
const assert=require("assert")
const radar=require("../modules/radar.js")
const geometry=require("../modules/map-geometry.js")
function fixture(){const p=geometry.paperHexToLogical(1,"1510"), target=geometry.neighbor(p,0);return {optionalRadarRules:true,phase:"rh_launch",currentAircraftId:1,turn:2,nextRadarLockId:1,radarLocks:[],aircraft:[
    {id:1,owner:"Red",position:p,heading:0,altitude:10,status:"normal",radarValue:8,radarAttemptedThisTurn:false},
    {id:2,owner:"Blue",position:target,heading:3,altitude:10,status:"normal",radarValue:0},
    {id:3,owner:"Red",position:p,heading:0,altitude:10,status:"normal",radarValue:6}
]}}
let g=fixture()
assert.equal(radar.validateRadarLockAttempt(g,1,2).valid,true)
assert.equal(radar.resolveRadarRoll(8,7),"locked");assert.equal(radar.resolveRadarRoll(8,8),"locked");assert.equal(radar.resolveRadarRoll(8,9),"failed")
g.aircraft[1].altitude=15;assert.deepStrictEqual(radar.calculateModifiedRadarValue(g,1,2),{base:8,altitudeModifier:-3,friendlyModifier:0,modified:5})
g.aircraft[1].altitude=5;assert.equal(radar.calculateModifiedRadarValue(g,1,2).altitudeModifier,3)
g.aircraft[1].altitude=10;g.radarLocks=[{id:"r",lockerId:3,targetId:2,owner:"Red",status:"locked"}]
assert.equal(radar.calculateModifiedRadarValue(g,1,2).friendlyModifier,-1)
g.radarLocks[0].owner="Blue";g.aircraft[2].owner="Blue";assert.equal(radar.calculateModifiedRadarValue(g,1,2).friendlyModifier,0)
g=fixture();g.aircraft[0].radarValue=0;assert.equal(radar.validateRadarLockAttempt(g,1,2).reason,"no_radar")
g=fixture();g.optionalRadarRules=false;assert.equal(radar.validateRadarLockAttempt(g,1,2).reason,"optional_radar_disabled")
assert.doesNotThrow(()=>JSON.stringify(radar.createRadarLock(fixture(),1,2)))
console.log("verify-radar-rules: value, roll boundary, altitude caps and friendly-only modifier passed")
