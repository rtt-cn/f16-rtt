"use strict"

const geometry = require("./map-geometry.js")

const SPECIAL_MANEUVERS = Object.freeze({ IMMELMANN: "immelmann", SPLIT_S: "split_s", RUDDER_ROLL: "rudder_roll" })
const REVERSAL_COLUMNS = Object.freeze(["left", "straight", "right"])
const RUDDER_STATES = Object.freeze(["level_straight", "dive_straight"])
const copy = value => JSON.parse(JSON.stringify(value))
function healthy(a) { return !!a && a.status !== "damaged" && a.status !== "destroyed" && a.status !== "exited" && a.damageState !== "damaged" && a.damageState !== "misbombed" && !a.exited && !a.crashed }
function reversalState(id, row) {
    if (typeof id !== "string") return false
    return REVERSAL_COLUMNS.some(column => id === row + "_" + column)
}
function planReady(plan) { return !!plan && (plan.completed || plan.movementRemaining === 0) && !plan.specialManeuverCompleted }
function canPerformImmelmann(aircraft, plan) {
    return healthy(aircraft) && planReady(plan) && reversalState(plan.turnStartFlightStateId, "rapid_climb") && reversalState(plan.selectedFlightStateId, "rapid_climb")
}
function canPerformSplitS(aircraft, plan) {
    return healthy(aircraft) && planReady(plan) && reversalState(plan.turnStartFlightStateId, "rapid_dive") && reversalState(plan.selectedFlightStateId, "rapid_dive")
}
function canUseRudderRoll(aircraft, plan) {
    return healthy(aircraft) && !!plan && !plan.completed && RUDDER_STATES.includes(plan.turnStartFlightStateId) && RUDDER_STATES.includes(plan.selectedFlightStateId)
}
function getEligibleSpecialManeuvers(aircraft, plan) {
    const result = []
    if (canPerformImmelmann(aircraft, plan)) result.push(SPECIAL_MANEUVERS.IMMELMANN)
    if (canPerformSplitS(aircraft, plan)) result.push(SPECIAL_MANEUVERS.SPLIT_S)
    if (canUseRudderRoll(aircraft, plan)) result.push(SPECIAL_MANEUVERS.RUDDER_ROLL)
    return result
}
function getRudderRollDestination(position, heading, side) {
    if (side !== "left" && side !== "right") throw new RangeError("Rudder roll side must be left or right")
    const direction = side === "left" ? geometry.turnLeft(heading) : geometry.turnRight(heading)
    return { position: geometry.neighbor(position, direction), direction }
}
function applyEndOfMoveManeuver(aircraft, plan, maneuver) {
    const allowed = maneuver === SPECIAL_MANEUVERS.IMMELMANN ? canPerformImmelmann(aircraft, plan) :
        maneuver === SPECIAL_MANEUVERS.SPLIT_S ? canPerformSplitS(aircraft, plan) : false
    if (!allowed) throw new RangeError("Special maneuver is not eligible: " + maneuver)
    const next = copy(plan)
    next.heading = geometry.oppositeHeading(plan.heading)
    next.flightStateId = "level_straight"; next.selectedFlightStateId = "level_straight"
    next.specialManeuver = maneuver; next.specialManeuverCompleted = true; next.completed = true
    next.lastAction = "finish_with_" + maneuver
    next.visitedSteps.push({ type: next.lastAction, position: copy(next.position), heading: next.heading, altitude: next.altitude })
    return next
}
module.exports = { SPECIAL_MANEUVERS, REVERSAL_COLUMNS, RUDDER_STATES, reversalState, healthy,
    getEligibleSpecialManeuvers, canPerformImmelmann, canPerformSplitS, canUseRudderRoll,
    getRudderRollDestination, applyEndOfMoveManeuver }
