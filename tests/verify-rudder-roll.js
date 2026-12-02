"use strict"
const assert = require("assert")
const flight = require("../modules/flight-movement.js")
const special = require("../modules/special-maneuvers.js")
const geometry = require("../modules/map-geometry.js")
const cards = require("../data/aircraft-cards.js")
function make(state = "level_straight", heading = 0, position = { q: -15, r: 20 }) {
    const a = { aircraftId: 1, aircraftTypeId: "su-27", flightStateId: state, position, altitude: 15, heading,
        damageState: "normal", status: "normal", exited: false, crashed: false }
    const p = flight.getFlightProfile(a.aircraftTypeId, state)
    return flight.createFlightPlan(a, state, { movementAllowance: p.movementOptions[0], altitudeChange: p.altitudeChangeOptions[0], turnAllowance: p.turnOptions[0] || 0 })
}
assert(cards.find(c => c.id === "su-27"))
for (const state of ["level_straight", "dive_straight"]) assert(special.canUseRudderRoll({ status:"normal", damageState:"normal" }, make(state)))
assert(!special.canUseRudderRoll({ status:"damaged", damageState:"damaged" }, make()))
for (let heading = 0; heading < 6; heading++) for (const side of ["left", "right"]) {
    const p = make("level_straight", heading), action = { type: "rudder_roll_" + side }
    const next = flight.applyFlightAction(p, action, { boundaryRule: "extend", mapCount: 1 })
    const expected = special.getRudderRollDestination(p.position, heading, side)
    assert.deepStrictEqual(next.position, expected.position); assert.equal(next.heading, heading)
    assert.equal(next.lastEntryDirection, expected.direction); assert.equal(next.movementRemaining, p.movementRemaining - 1)
    assert.equal(next.turnsRemaining, p.turnsRemaining)
}
let p = make(); p = flight.applyFlightAction(p, {type:"move_forward"}, {boundaryRule:"extend"})
p = flight.applyFlightAction(p, {type:"rudder_roll_left"}, {boundaryRule:"extend"})
p = flight.applyFlightAction(p, {type:"rudder_roll_right"}, {boundaryRule:"extend"})
assert(p.usedRudderRoll); while (p.movementRemaining) p = flight.applyFlightAction(p, {type:"rudder_roll_left"}, {boundaryRule:"extend"})
p = flight.applyFlightAction(p, {type:"finish"}, {boundaryRule:"extend"})
assert.equal(p.flightStateId, "level_straight"); assert(p.specialManeuverCompleted)
// ★ 同样不能写死方向：从 A0101 出发，找一个一步就出编号区的航向来做边界测试。
//   （2026-10-15 方向表把四个斜向镜像回正后，原来固定的那侧已经不出图了。）
const corner = geometry.paperHexToLogical(0, "0101")
// 这里测的是 rudder_roll_right，方向是 heading+1，所以前进和右舵**都得**出图，
// 否则 status 还是 active，第 36 行的断言就站不住。
const outside = h => !geometry.isInsideNumberedMap(geometry.neighbor(corner, h), 1)
const outward = [0,1,2,3,4,5].find(h => outside(h) && outside((h + 1) % 6))
assert(outward !== undefined, "A0101 应该有一个前进和右舵都朝外的航向")
const edge = make("level_straight", outward, corner)
const forbidden = flight.getLegalFlightActions(edge, {boundaryRule:"forbidden", mapCount:1}).actions.map(x=>x.type)
assert(!forbidden.includes("rudder_roll_right"))
const exited = flight.applyFlightAction(edge, {type:"rudder_roll_right"}, {boundaryRule:"exit", mapCount:1})
assert(exited.exited && exited.completed)
const extended = flight.applyFlightAction(edge, {type:"rudder_roll_right"}, {boundaryRule:"extend", mapCount:1})
assert(!extended.exited && !geometry.isInsideNumberedMap(extended.position,1))
console.log("verify-rudder-roll: states, six headings, mixed/repeated steps and boundaries passed")
