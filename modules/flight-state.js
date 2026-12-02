"use strict"

const ROWS = Object.freeze(["rapid_climb", "climb", "level", "dive", "rapid_dive"])
const COLUMNS = Object.freeze(["sharp_left", "left", "straight", "right", "sharp_right"])
function getFlightState(row, column) {
    if (!ROWS.includes(row) || !COLUMNS.includes(column)) throw new RangeError("Unknown flight row or column")
    return row + "_" + column
}
function getFlightStatePosition(id) {
    for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++)
        if (getFlightState(ROWS[r], COLUMNS[c]) === id)
            return { row: ROWS[r], column: COLUMNS[c], rowIndex: r, columnIndex: c }
    throw new RangeError("Unknown flight state: " + id)
}
function restricted(damage = "normal") {
    if (!["normal", "damaged", "misbombed"].includes(damage)) throw new RangeError("Unknown damageState")
    return damage !== "normal"
}
function getReachableFlightStates(current, aircraft, damage = "normal") {
    const p = getFlightStatePosition(current)
    const limit = restricted(damage)
    const states = []
    for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
        if (limit && (r < 1 || r > 3 || c < 1 || c > 3)) continue
        if (Math.abs(r - p.rowIndex) + Math.abs(c - p.columnIndex) <= 2)
            states.push(getFlightState(ROWS[r], COLUMNS[c]))
    }
    return { status: states.length ? "ok" : "crashed", reason: states.length ? null : "cannot_return_to_central_region", states }
}
function canTransitionFlightState(from, to, aircraft, damage) {
    getFlightStatePosition(to)
    return getReachableFlightStates(from, aircraft, damage).states.includes(to)
}
// Explicit path verification distinguishes a diagonal jump from two orthogonal steps.
function validateFlightStatePath(path, aircraft, damage) {
    if (!Array.isArray(path) || path.length < 1 || path.length > 3) return false
    const positions = path.map(getFlightStatePosition)
    for (let i = 1; i < positions.length; i++)
        if (Math.abs(positions[i].rowIndex - positions[i-1].rowIndex) + Math.abs(positions[i].columnIndex - positions[i-1].columnIndex) !== 1) return false
    return canTransitionFlightState(path[0], path[path.length-1], aircraft, damage)
}
module.exports = { ROWS, COLUMNS, getFlightState, getFlightStatePosition, getReachableFlightStates, canTransitionFlightState, validateFlightStatePath }
