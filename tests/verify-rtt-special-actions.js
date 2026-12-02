"use strict"
const assert = require("assert")
const rules = require("../rules.js")
const flight = require("../modules/flight-movement.js")
function readyGame(start, selected) {
    const g = rules.setup(29, "Development Sandbox", {}), a = g.aircraft[0]
    a.flightStateId = start; a.damageState = "normal"; a.status = "normal"
    const profile = flight.getFlightProfile(a.aircraftTypeId, selected)
    let p = flight.createFlightPlan(a, selected, { movementAllowance: profile.movementOptions[0], altitudeChange: profile.altitudeChangeOptions[0], turnAllowance: profile.turnOptions[0] || 0 }, {boundaryRule:"extend"})
    while (p.movementRemaining) p = flight.applyFlightAction(p,{type:"move_forward"},{boundaryRule:"extend"})
    // 规则 10.0(2)：性能卡上的数值必须消耗完，高度额度没走完就不能结束移动
    while (p.altitudeRemaining !== 0) p = flight.applyFlightAction(p,{type:"altitude_change"},{boundaryRule:"extend"})
    g.pendingFlightPlan=p; g.pendingSelections=null; g.currentAircraftId=a.id; g.active=a.owner; g.phase=g.state="move_aircraft"; g.movementQueue=[a.id]
    return g
}
let g = readyGame("rapid_climb_straight", "rapid_climb_straight"), before = JSON.stringify(g)
const headingBefore = g.pendingFlightPlan.heading
let view = rules.view(g,"Blue"); assert(view.actions.finish_move); assert(view.actions.finish_with_immelmann)
assert.equal(JSON.stringify(g),before); assert.equal(rules.view(g,"Red").actions,null)
assert.throws(()=>rules.action(g,"Red","finish_with_immelmann",null))
rules.action(g,"Blue","finish_with_immelmann",null)
assert.equal(g.aircraft[0].flightStateId,"level_straight"); assert.equal(g.aircraft[0].heading,(headingBefore+3)%6)
g = readyGame("rapid_dive_straight", "rapid_dive_straight")
assert(rules.view(g,"Blue").actions.finish_with_split_s)
g.aircraft[0].damageState="damaged"; g.aircraft[0].status="damaged"
assert(!rules.view(g,"Blue").actions.finish_with_split_s)
assert.throws(()=>rules.action(g,"Blue","finish_with_split_s",null))
console.log("verify-rtt-special-actions: authority, legal exposure, normal finish and damage rejection passed")
