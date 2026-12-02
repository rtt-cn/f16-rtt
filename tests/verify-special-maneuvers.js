"use strict"
const assert = require("assert")
const special = require("../modules/special-maneuvers.js")
function aircraft(overrides = {}) { return { status: "normal", damageState: "normal", exited: false, crashed: false, ...overrides } }
function plan(start, selected, heading = 0, overrides = {}) { return { turnStartFlightStateId: start, selectedFlightStateId: selected,
    heading, position: { q: -15, r: 20 }, altitude: 15, movementRemaining: 0, completed: false,
    specialManeuverCompleted: false, lastEntryDirection: 2, visitedSteps: [], ...overrides } }
for (const heading of [0,1,2,3,4,5]) {
    const p = plan("rapid_climb_straight", "rapid_climb_left", heading)
    assert(special.canPerformImmelmann(aircraft(), p))
    const next = special.applyEndOfMoveManeuver(aircraft(), p, "immelmann")
    assert.equal(next.heading, (heading + 3) % 6); assert.deepStrictEqual(next.position, p.position)
    assert.equal(next.altitude, p.altitude); assert.equal(next.flightStateId, "level_straight")
    assert.equal(next.lastEntryDirection, 2); assert(next.specialManeuverCompleted)
    assert.throws(() => special.applyEndOfMoveManeuver(aircraft(), next, "immelmann"))
}
assert(!special.canPerformImmelmann(aircraft(), plan("climb_straight", "rapid_climb_straight")))
assert(!special.canPerformImmelmann(aircraft(), plan("rapid_climb_straight", "climb_straight")))
assert(!special.canPerformImmelmann(aircraft({ status: "damaged", damageState: "damaged" }), plan("rapid_climb_straight", "rapid_climb_straight")))
assert(!special.canPerformImmelmann(aircraft(), plan("rapid_climb_straight", "rapid_climb_straight", 0, { movementRemaining: 1 })))
for (const heading of [0,1,2,3,4,5]) {
    const p = plan("rapid_dive_straight", "rapid_dive_right", heading)
    assert(special.canPerformSplitS(aircraft(), p))
    const next = special.applyEndOfMoveManeuver(aircraft(), p, "split_s")
    assert.equal(next.heading, (heading + 3) % 6); assert.deepStrictEqual(next.position, p.position); assert.equal(next.altitude, p.altitude)
}
assert(!special.canPerformSplitS(aircraft({ damageState: "misbombed" }), plan("rapid_dive_straight", "rapid_dive_straight")))
console.log("verify-special-maneuvers: Immelmann and Split S prerequisites, six headings and immutable effects passed")
