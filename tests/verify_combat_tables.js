"use strict"

const assert = require("assert")
const fs = require("fs")
const vm = require("vm")
const data = require("../data.js")

const gun = {
    A:{front:[7,4,null],rear_side:[9,5,3],rear:[11,7,4]}, B:{front:[4,2,null],rear_side:[7,3,2],rear:[9,4,3]},
    C:{front:[3,2,null],rear_side:[6,3,2],rear:[8,4,2]}, D:{front:[4,2,null],rear_side:[7,4,2],rear:[8,5,3]},
    E:{front:[2,null,null],rear_side:[6,3,null],rear:[7,4,null]}, F:{front:[2,null,null],rear_side:[4,2,null],rear:[6,3,null]},
    G:{front:[6,3,null],rear_side:[8,5,3],rear:[10,7,5]}
}
const hs={us_early:[5,7,8,7,5,4,3,null,null,null],us_mature:[6,7,9,8,6,5,4,3,2,2],ussr:[5,7,8,7,5,3,2,null,null,null],france:[5,7,8,7,6,4,3,2,null,null]}
const rh={us_early:[6,7,7,6,5,4,3,2],us_mature:[7,8,7,6,5,5,4,3],ussr:[5,7,6,4,4,4,2,2],france:[6,7,6,5,5,4,3,2]}
const gunRanges=[[0,0],[1,1],[2,2]], hsRanges=[[1,1],[2,2],[3,3],[4,4],[5,7],[8,10],[11,13],[14,16],[17,20],[21,null]], rhRanges=[[4,6],[7,9],[10,12],[13,15],[16,20],[21,25],[26,30],[31,null]]
const values=x=>x.map(c=>c.threshold), ranges=x=>x.map(c=>[c.range.min,c.range.max])

assert.deepStrictEqual(data.altitude,{min:0,max:37,meters_per_level:200})
assert.deepStrictEqual(data.combat_tables.gun.gun_classes,Object.keys(gun))
assert.deepStrictEqual(data.combat_tables.gun.aspects,["front","rear_side","rear"])
assert.strictEqual(Object.keys(data.combat_tables.gun.entries).length,7)
for(const cls of Object.keys(gun)) for(const aspect of Object.keys(gun[cls])) {
    const row=data.combat_tables.gun.entries[cls][aspect]
    assert.strictEqual(row.length,3); assert.deepStrictEqual(ranges(row),gunRanges); assert.deepStrictEqual(values(row),gun[cls][aspect])
}
for(const [name,expected,bands] of [["hs",hs,hsRanges],["rh",rh,rhRanges]]) {
    const table=data.combat_tables[name]
    assert.deepStrictEqual(table.missile_classes,["us_early","us_mature","ussr","france"])
    assert.strictEqual(Object.keys(table.entries).length,4)
    for(const cls of Object.keys(expected)) {
        assert.strictEqual(table.entries[cls].length,bands.length)
        assert.deepStrictEqual(ranges(table.entries[cls]),bands); assert.deepStrictEqual(values(table.entries[cls]),expected[cls])
    }
}
const thresholdNulls=table=>JSON.stringify(table).match(/"threshold":null/g)?.length||0
assert.strictEqual(thresholdNulls(data.combat_tables.gun.entries),13)
assert.strictEqual(thresholdNulls(data.combat_tables.hs.entries),8)
assert.strictEqual(thresholdNulls(data.combat_tables.rh.entries),0)
assert.doesNotThrow(()=>JSON.stringify(data))
const browser={}; vm.runInNewContext(fs.readFileSync(require.resolve("../data.js"),"utf8"),browser)
assert.deepStrictEqual(JSON.parse(JSON.stringify(browser.data)),JSON.parse(JSON.stringify(data)))
console.log("verify_combat_tables: 7x9 gun, 4x10 HS, and 4x8 RH cells passed")
