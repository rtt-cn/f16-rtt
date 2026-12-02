"use strict"
const assert=require("assert"), rules=require("../rules.js")
assert.strictEqual(rules.getGunThreshold("A","front",0),7); assert.strictEqual(rules.getGunThreshold("G","rear",2),5); assert.strictEqual(rules.getGunThreshold("A","front",2),null)
assert.strictEqual(rules.getHsThreshold("us_early",1),5); assert.strictEqual(rules.getHsThreshold("us_mature",21),2); assert.strictEqual(rules.getHsThreshold("france",21),null)
assert.strictEqual(rules.getRhThreshold("us_early",3),null); assert.strictEqual(rules.getRhThreshold("us_early",4),6); assert.strictEqual(rules.getRhThreshold("france",31),2)
assert.strictEqual(rules.resolveGunRoll(7,6),"destroyed"); assert.strictEqual(rules.resolveGunRoll(7,7),"damaged"); assert.strictEqual(rules.resolveGunRoll(7,8),"miss")
assert.strictEqual(rules.resolveMissileRoll(7,6),"destroyed"); assert.strictEqual(rules.resolveMissileRoll(7,7),"destroyed"); assert.strictEqual(rules.resolveMissileRoll(7,8),"miss")
assert.strictEqual(rules.validateHsGeometry(0,0),false); assert.strictEqual(rules.validateHsGeometry(1,0),true); assert.strictEqual(rules.validateHsGeometry(1,2),true); assert.strictEqual(rules.validateHsGeometry(1,3),false)
assert.strictEqual(rules.validateRhGeometry(3,0),false); assert.strictEqual(rules.validateRhGeometry(4,0),true); assert.strictEqual(rules.validateRhGeometry(4,3),true); assert.strictEqual(rules.validateRhGeometry(4,4),false)
for(const [call,expected] of [[()=>rules.getGunThreshold("Z","front",0),null],[()=>rules.getGunThreshold("A","unknown",0),null],[()=>rules.getGunThreshold("A","front","0"),null],[()=>rules.getHsThreshold("unknown",1),null],[()=>rules.getRhThreshold(null,4),null],[()=>rules.resolveGunRoll(null,7),null],[()=>rules.resolveMissileRoll(7,NaN),null],[()=>rules.validateHsGeometry("1",0),false],[()=>rules.validateRhGeometry(4,undefined),false]]) { assert.doesNotThrow(call); assert.strictEqual(call(),expected) }
console.log("verify_combat_resolution: thresholds, rolls, geometry, and invalid inputs passed")
