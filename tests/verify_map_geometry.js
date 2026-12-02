"use strict"

const assert = require("assert")
const data = require("../data.js")
const geo = require("../modules/map-geometry.js")

assert.deepStrictEqual(geo.parsePaperHex("0101"), { code: "0101", column: 1, row: 1 })
assert.strictEqual(geo.formatPaperHex(1, 1), "0101")
assert.strictEqual(geo.formatPaperHex(29, 18), "2918")
assert.deepStrictEqual(geo.logicalToPaperHex(geo.paperHexToLogical(2, "2918")), { mapIndex: 2, code: "2918", column: 29, row: 18 })

for (let paper = 1; paper <= 6; paper++)
    assert.strictEqual(geo.internalHeadingToPaper(geo.paperHeadingToInternal(paper)), paper)
for (let internal = 0; internal < 6; internal++)
    assert.strictEqual(geo.paperHeadingToInternal(geo.internalHeadingToPaper(internal)), internal)
assert.strictEqual(geo.paperHeadingToInternal(6), 0)
assert.strictEqual(geo.internalHeadingToPaper(0), 6)

let left = 2, right = 2
for (let i = 0; i < 6; i++) { left = geo.turnLeft(left); right = geo.turnRight(right) }
assert.strictEqual(left, 2); assert.strictEqual(right, 2)
for (let heading = 0; heading < 6; heading++)
    assert.strictEqual(geo.oppositeHeading(heading), (heading + 3) % 6)

const odd = geo.paperHexToLogical(0, "0305")
assert.deepStrictEqual(geo.neighbors(odd).map(p => geo.logicalToPaperHex(p).code), ["0304","0205","0206","0306","0406","0405"])
const even = geo.paperHexToLogical(0, "0405")
assert.deepStrictEqual(geo.neighbors(even).map(p => geo.logicalToPaperHex(p).code), ["0404","0304","0305","0406","0505","0504"])

const seamTop = geo.paperHexToLogical(0, "0118")
const seamBottom = geo.paperHexToLogical(1, "0101")
assert.strictEqual(geo.hexDistance(seamTop, seamBottom), 1)
assert.deepStrictEqual(geo.neighbor(seamTop, 3), seamBottom)

const unique = new Set()
for (let mapIndex = 0; mapIndex < 3; mapIndex++)
    for (let column = 1; column <= 29; column++)
        for (let row = 1; row <= 18; row++) {
            const p = geo.paperHexToLogical(mapIndex, geo.formatPaperHex(column, row))
            unique.add(p.q + "," + p.r)
        }
assert.strictEqual(unique.size, 1566)
assert.strictEqual(data.map_spec.total_numbered_hexes, 1566)

const rightEdge = geo.paperHexToLogical(0, "0105")
const outsideRight = geo.neighbor(rightEdge, 1)
assert.strictEqual(geo.isInsideNumberedMap(outsideRight, 1), false)
assert.notDeepStrictEqual(outsideRight, geo.paperHexToLogical(0, "2905"))
assert.strictEqual(geo.isInsideNumberedMap(geo.paperHexToLogical(0,"2918"),1), true)
assert.strictEqual(geo.isInsideNumberedMap(geo.paperHexToLogical(1,"0101"),1), false)
assert.strictEqual(geo.isInsideNumberedMap(geo.paperHexToLogical(2,"2918"),3), true)

for (const call of [
    () => geo.parsePaperHex("101"), () => geo.parsePaperHex("0001"), () => geo.parsePaperHex("0119"),
    () => geo.formatPaperHex(30,1), () => geo.paperHexToLogical(-1,"0101"),
    () => geo.neighbor({q:0,r:0},6), () => geo.turnLeft(-1),
    () => geo.paperHeadingToInternal(0), () => geo.internalHeadingToPaper(6)
]) assert.throws(call)

console.log("verify_map_geometry: coordinates, headings, seams, neighbors, distance, and bounds passed")
