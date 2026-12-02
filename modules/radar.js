"use strict"

const { classifyRelativeAspect } = require("./gun-combat.js")

function unit(game, id) { return game?.aircraft?.find(a => a.id === id) || null }
function inPlay(a) { return !!a && a.status !== "destroyed" && a.status !== "exited" && !a.crashed && !a.exited }
function getRadarLockByLocker(game, lockerId) {
    return Array.isArray(game?.radarLocks) ? game.radarLocks.find(lock => lock.lockerId === lockerId && lock.status === "locked") || null : null
}
function hasOwnRadarLock(game, lockerId, targetId) {
    const lock = getRadarLockByLocker(game, lockerId)
    return !!lock && lock.targetId === targetId
}
function getRadarGeometry(game, lockerId, targetId) {
    const locker = unit(game, lockerId), target = unit(game, targetId)
    if (!locker?.position || !target?.position) return null
    return { altitudeDifference: Math.abs(target.altitude - locker.altitude), targetAspectFromLocker: classifyRelativeAspect(locker, target) }
}
function validateRadarLockGeometry(game, lockerId, targetId) {
    const locker = unit(game, lockerId), target = unit(game, targetId)
    if (!inPlay(locker) || !inPlay(target)) return { valid: false, reason: "aircraft_not_in_play" }
    if (locker.id === target.id || locker.owner === target.owner) return { valid: false, reason: "not_enemy" }
    const geometry = getRadarGeometry(game, lockerId, targetId)
    if (!geometry || geometry.altitudeDifference > 3) return { valid: false, reason: "altitude", geometry }
    if (geometry.targetAspectFromLocker !== "front") return { valid: false, reason: "target_not_front", geometry }
    return { valid: true, reason: null, geometry }
}
function friendlyLockPenalty(game, lockerId, targetId) {
    const locker = unit(game, lockerId)
    return game?.radarLocks?.some(lock => lock.status === "locked" && lock.targetId === targetId &&
        lock.lockerId !== lockerId && unit(game, lock.lockerId)?.owner === locker?.owner) ? -1 : 0
}
function calculateModifiedRadarValue(game, lockerId, targetId) {
    const locker = unit(game, lockerId), target = unit(game, targetId)
    if (!locker || !target || !Number.isInteger(locker.radarValue)) return null
    const difference = target.altitude - locker.altitude
    const altitudeModifier = Math.max(-3, Math.min(3, -difference))
    const friendlyModifier = friendlyLockPenalty(game, lockerId, targetId)
    return { base: locker.radarValue, altitudeModifier, friendlyModifier,
        modified: locker.radarValue + altitudeModifier + friendlyModifier }
}
function validateRadarLockAttempt(game, lockerId, targetId) {
    if (!game?.optionalRadarRules) return { valid: false, reason: "optional_radar_disabled" }
    if (game.phase !== "rh_launch") return { valid: false, reason: "not_rh_launch_phase" }
    if (game.currentAircraftId !== lockerId) return { valid: false, reason: "not_current_aircraft" }
    const locker = unit(game, lockerId)
    if (!Number.isInteger(locker?.radarValue) || locker.radarValue <= 0) return { valid: false, reason: "no_radar" }
    if (locker.radarAttemptedThisTurn) return { valid: false, reason: "already_attempted" }
    if (getRadarLockByLocker(game, lockerId)) return { valid: false, reason: "already_locked" }
    const geometry = validateRadarLockGeometry(game, lockerId, targetId)
    if (!geometry.valid) return geometry
    return { valid: true, reason: null, geometry: geometry.geometry,
        radar: calculateModifiedRadarValue(game, lockerId, targetId) }
}
function getLegalRadarTargets(game, lockerId) {
    return Array.isArray(game?.aircraft) ? game.aircraft.filter(a => validateRadarLockAttempt(game, lockerId, a.id).valid).map(a => a.id) : []
}
function resolveRadarRoll(modifiedRadarValue, roll) {
    if (!Number.isInteger(modifiedRadarValue) || !Number.isInteger(roll)) return null
    return roll <= modifiedRadarValue ? "locked" : "failed"
}
function createRadarLock(game, lockerId, targetId) {
    const locker = unit(game, lockerId)
    return { id: `radar-${Number.isInteger(game.nextRadarLockId) ? game.nextRadarLockId : 1}`,
        lockerId, targetId, owner: locker.owner, acquiredTurn: game.turn, status: "locked" }
}
function cleanupRadarLocks(game) {
    const kept = [], removed = []
    for (const lock of game?.radarLocks || []) {
        const check = validateRadarLockGeometry(game, lock.lockerId, lock.targetId)
        if (lock.status === "locked" && check.valid) kept.push(lock)
        else removed.push({ ...lock, status: "cleared", clearedTurn: game.turn, reason: check.reason || "invalid" })
    }
    return { kept, removed }
}

module.exports = { getRadarLockByLocker, hasOwnRadarLock, getRadarGeometry, validateRadarLockGeometry,
    friendlyLockPenalty, calculateModifiedRadarValue, validateRadarLockAttempt, getLegalRadarTargets,
    resolveRadarRoll, createRadarLock, cleanupRadarLocks }
