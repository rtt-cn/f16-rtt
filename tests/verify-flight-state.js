"use strict"
const assert = require("node:assert/strict")
const s = require("../modules/flight-state.js")
let checks = 0
for (const row of s.ROWS) for (const col of s.COLUMNS) {
    const id = s.getFlightState(row, col)
    assert.equal(s.getFlightStatePosition(id).row, row)
    assert(s.canTransitionFlightState(id, id))
    const damaged = s.getReachableFlightStates(id, null, "damaged")
    assert.equal(damaged.status, "ok")
    assert(damaged.states.length > 0)
    for (const dest of damaged.states) {
        const p = s.getFlightStatePosition(dest)
        assert(p.rowIndex >= 1 && p.rowIndex <= 3 && p.columnIndex >= 1 && p.columnIndex <= 3)
    }
    checks++
}
assert(s.canTransitionFlightState("level_straight", "climb_straight"))
assert(s.canTransitionFlightState("level_straight", "rapid_climb_straight"))
assert(s.canTransitionFlightState("level_straight", "climb_left"))
assert(!s.validateFlightStatePath(["level_straight", "climb_left"]))
assert(s.validateFlightStatePath(["level_straight", "level_left", "climb_left"]))
assert(!s.canTransitionFlightState("rapid_climb_sharp_left", "rapid_dive_sharp_right"))
assert(!s.canTransitionFlightState("climb_left", "rapid_climb_left", null, "damaged"))
assert(s.canTransitionFlightState("rapid_climb_sharp_left", "climb_left", null, "misbombed"))
assert.throws(() => s.getFlightState("outside", "left"))
assert.throws(() => s.getFlightStatePosition("invalid"))
console.log("verify-flight-state: 25 origins checked including damaged recovery; transitions and paths passed")
