"use strict"

const assert = require("assert")
const geo = require("../modules/map-geometry.js")
const { EDGE_BEHAVIOR, resolveBoundaryStep } = require("../modules/boundary.js")

const edge = geo.paperHexToLogical(0, "0105")
const original = JSON.parse(JSON.stringify(edge))
const forbidden = resolveBoundaryStep(edge, 1, EDGE_BEHAVIOR.FORBIDDEN, { mapCount: 1 })
assert.strictEqual(forbidden.allowed, false); assert.strictEqual(forbidden.exited, false)
assert.deepStrictEqual(forbidden.position, edge); assert.deepStrictEqual(edge, original)
assert.strictEqual(geo.isInsideNumberedMap(forbidden.attemptedPosition, 1), false)

const exited = resolveBoundaryStep(edge, 1, EDGE_BEHAVIOR.EXIT, { mapCount: 1 })
assert.strictEqual(exited.allowed, true); assert.strictEqual(exited.exited, true)
assert.strictEqual(Object.hasOwn(exited, "victory"), false); assert.strictEqual(Object.hasOwn(exited, "result"), false)

const extended1 = resolveBoundaryStep(edge, 1, EDGE_BEHAVIOR.EXTEND, { mapCount: 1 })
const extended2 = resolveBoundaryStep(extended1.position, 1, EDGE_BEHAVIOR.EXTEND, { mapCount: 1 })
assert.strictEqual(extended1.allowed, true); assert.strictEqual(extended1.exited, false)
assert.strictEqual(extended2.allowed, true); assert.strictEqual(extended2.exited, false)
assert.strictEqual(geo.hexDistance(edge, extended2.position), 2)
assert.notDeepStrictEqual(extended1.position, geo.paperHexToLogical(0, "2905"))

const inside = resolveBoundaryStep(geo.paperHexToLogical(0,"0105"),3,EDGE_BEHAVIOR.FORBIDDEN,{mapCount:1})
assert.strictEqual(inside.allowed,true); assert.strictEqual(inside.boundaryBehavior,null)

const policy = {
    default: EDGE_BEHAVIOR.FORBIDDEN,
    overrides: [{ when: details => details.context.faction === "Blue", behavior: EDGE_BEHAVIOR.EXIT }]
}
assert.strictEqual(resolveBoundaryStep(edge,1,policy,{mapCount:1,faction:"Blue"}).exited,true)
assert.strictEqual(resolveBoundaryStep(edge,1,policy,{mapCount:1,faction:"Red"}).allowed,false)
assert.strictEqual(resolveBoundaryStep(edge,1,details => details.context.turn > 2 ? EDGE_BEHAVIOR.EXTEND : EDGE_BEHAVIOR.FORBIDDEN,{mapCount:1,turn:3}).allowed,true)

assert.strictEqual(geo.isInsideNumberedMap(geo.paperHexToLogical(0,"2918"),1),true)
assert.strictEqual(geo.isInsideNumberedMap(geo.paperHexToLogical(1,"0101"),1),false)
assert.strictEqual(geo.isInsideNumberedMap(geo.paperHexToLogical(2,"2918"),3),true)
assert.throws(()=>resolveBoundaryStep(edge,6,EDGE_BEHAVIOR.FORBIDDEN,{mapCount:1}))
assert.throws(()=>resolveBoundaryStep(edge,1,"wrap",{mapCount:1}))

console.log("verify_boundary_modes: forbidden, exit, extend, overrides, and map counts passed")
