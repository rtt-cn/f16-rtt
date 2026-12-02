"use strict"
const assert=require("assert"), rules=require("../rules.js"), data=require("../data.js")
function plain(v,a=new Set()){if(v===undefined||typeof v==="function")throw Error("non-JSON");if(v===null||typeof v!=="object")return;if(v instanceof Map||v instanceof Set||a.has(v))throw Error("non-JSON");a.add(v);for(const k of Object.keys(v))plain(v[k],a);a.delete(v)}
const game=rules.setup(42,"Development Sandbox",{sample:"value"}), restored=JSON.parse(JSON.stringify(game)); plain(game)
for(const k of ["seed","scenario","options","state","active","turn","aircraft"])assert.deepStrictEqual(restored[k],game[k])
assert.strictEqual(rules.view(restored,"Blue").state,"choose_flight_state"); assert.doesNotThrow(()=>JSON.stringify(data))
for(const k of ["aircraft","flight_states","weapons","maps","scenarios"])assert.deepStrictEqual(data[k],{})
for(const k of ["gun","hs","rh"])assert.ok(data.combat_tables[k])
assert.deepStrictEqual(data.altitude,{min:0,max:37,meters_per_level:200})
console.log("verify_serialization: game and populated static tables passed")
