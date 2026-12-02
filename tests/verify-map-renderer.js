"use strict"

const assert = require("assert")
const geometry = require("../modules/map-geometry.js")
const renderer = require("../modules/map-renderer.js")
const rules = require("../rules.js")

const EPSILON = 1e-9
const close = (actual, expected, message) => assert(Math.abs(actual - expected) < EPSILON, message)
const finitePoint = point => Number.isFinite(point.x) && Number.isFinite(point.y)

const single = renderer.buildMapModel(["A"])
assert.equal(single.hexes.length, 522)
assert.equal(new Set(single.hexes.map(hex => hex.key)).size, 522)
assert(single.hexes.some(hex => hex.key === "A:0101"))
assert(single.hexes.some(hex => hex.key === "A:2918"))
assert.equal(single.unnumberedHalfHexCount, 2)

// 纸面列号 01 在**最左**，29 在最右。
// 依据：规则书「地图A的左侧（格子 00XX 列）」（剧本 7-1 / 9），
// 以及剧本 9「从地图C的右侧格子（XX18 列）登场」—— 最右列号最大。
const leftmost = single.hexes.find(hex => hex.code === "0101")
const rightmost = single.hexes.find(hex => hex.code === "2901")
assert(leftmost.center.x < rightmost.center.x, "column 01 must appear to the left of column 29")
const oddTop = single.hexes.find(hex => hex.code === "0101")
const evenTop = single.hexes.find(hex => hex.code === "0201")
close(oddTop.center.y - evenTop.center.y, single.hexHeight / 2, "odd columns shift down half a hex")
close(evenTop.vertices[4].y, single.padding, "even xx01 top edge aligns with top boundary")
const oddBottom = single.hexes.find(hex => hex.code === "0118")
assert(oddBottom.vertices[1].y > single.sheets[0].bottom, "odd xx18 extends below the sheet boundary")
assert(single.hexes.every(hex => hex.vertices.length === 6 && finitePoint(hex.center) && hex.vertices.every(finitePoint)))

const three = renderer.buildMapModel(["A", "B", "C"])
assert.equal(three.hexes.length, 1566)
for (const id of ["A", "B", "C"])
    assert.equal(three.hexes.filter(hex => hex.mapId === id).length, 522)
assert.equal(new Set(three.hexes.map(hex => hex.key)).size, 1566)
assert.equal(new Set(three.hexes.map(hex => hex.svgId)).size, 1566)
assert.equal(three.unnumberedHalfHexCount, 6)
assert(three.sheets[0].top < three.sheets[1].top && three.sheets[1].top < three.sheets[2].top)
assert.equal(three.seams.length, 2)
assert.equal(three.width, single.width, "joined maps retain the single-map width")
close(three.height - single.height, 2 * single.sheetHeight, "joined height adds two sheet heights")

for (const [upperId, lowerId, upperIndex] of [["A", "B", 0], ["B", "C", 1]]) {
    const upper = three.hexes.find(hex => hex.key === upperId + ":0118")
    const lower = three.hexes.find(hex => hex.key === lowerId + ":0101")
    assert.equal(geometry.hexDistance(upper.logical, lower.logical), 1)
    close(lower.center.y - upper.center.y, three.hexHeight, "seam neighbors are one center spacing apart")
    close(upper.vertices[1].y, lower.vertices[4].y, "seam neighbor polygons touch")
    assert.equal(three.hexes.filter(hex => hex.key === upperId + ":0118").length, 1)
    close(three.seams[upperIndex].y, three.sheets[upperIndex].bottom, "seam follows the shared sheet boundary")
}

const sample = geometry.paperHexToLogical(0, "1510")
const samplePixel = renderer.paperHexToPixel(0, "1510")
for (const adjacent of geometry.neighbors(sample)) {
    const paper = geometry.logicalToPaperHex(adjacent)
    const pixel = renderer.paperHexToPixel(paper.mapIndex, paper.code)
    close(Math.hypot(pixel.x - samplePixel.x, pixel.y - samplePixel.y), Math.sqrt(3) * single.hexSize,
        "logical neighbors use the flat-top center spacing")
}
assert.deepEqual(renderer.paperHexToPixel(2, "2918"), renderer.paperHexToPixel(2, "2918"))
assert.throws(() => renderer.buildMapModel([]))
assert.throws(() => renderer.buildMapModel(["A", "A"]))

const oneMapView = rules.view(rules.setup(1, rules.default_scenario, {}), "Observer")
const threeMapView = rules.view(rules.setup(1, "pakistan-air-war-1988", {}), "Observer")
assert.deepEqual(oneMapView.mapLayout, [{ id: "A", mapIndex: 0 }])
assert.deepEqual(threeMapView.mapLayout, [
    { id: "A", mapIndex: 0 }, { id: "B", mapIndex: 1 }, { id: "C", mapIndex: 2 }
])

console.log("verify-map-renderer: 522/1566 cells, orientation, parity, seams, dimensions and finite SVG geometry passed")
