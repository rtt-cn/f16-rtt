"use strict"

const geometry = require("./map-geometry.js")
const combat = require("./combat.js")
const { classifyRelativeAspect } = require("./gun-combat.js")
const radar = require("./radar.js")

const ACTIVE_STATUS = "guiding"
const TERMINAL_STATUSES = Object.freeze(["aborted", "resolved", "missed", "hit", "cancelled"])

function unit(game, id) { return game?.aircraft?.find(a => a.id === id) || null }
function inPlay(a) { return !!a && a.status !== "destroyed" && a.status !== "exited" && !a.crashed && !a.exited }
function activeGuidance(game) { return Array.isArray(game?.rhGuidance) ? game.rhGuidance.filter(g => g.status === ACTIVE_STATUS) : [] }
function getActiveGuidanceByLauncher(game, launcherId) {
    return activeGuidance(game).find(g => g.launcherId === launcherId) || null
}
function isAircraftGuiding(game, launcherId) { return !!getActiveGuidanceByLauncher(game, launcherId) }
function getRhGeometry(game, launcherId, targetId) {
    const launcher = unit(game, launcherId), target = unit(game, targetId)
    if (!launcher?.position || !target?.position) return null
    return {
        range: geometry.hexDistance(launcher.position, target.position),
        altitudeDifference: Math.abs(launcher.altitude - target.altitude),
        targetAspectFromLauncher: classifyRelativeAspect(launcher, target)
    }
}
function validFamily(game, launcher) {
    const family = launcher?.weapons?.rh?.family
    return typeof family === "string" && Object.prototype.hasOwnProperty.call(game?.combatTables?.rh || {}, family)
        ? family : (typeof family === "string" && combat.getRhThreshold(family, 4) !== null ? family : null)
}
function validateRhLaunch(game, launcherId, targetId) {
    const launcher = unit(game, launcherId), target = unit(game, targetId)
    if (game?.phase !== "rh_launch") return { valid: false, reason: "not_rh_launch_phase" }
    if (!inPlay(launcher) || !inPlay(target)) return { valid: false, reason: "aircraft_not_in_play" }
    if (launcher.id === target.id || launcher.owner === target.owner) return { valid: false, reason: "not_enemy" }
    if (game.currentAircraftId !== launcher.id) return { valid: false, reason: "not_current_launcher" }
    if (launcher.attackUsedThisTurn) return { valid: false, reason: "attack_already_used" }
    if (isAircraftGuiding(game, launcher.id)) return { valid: false, reason: "already_guiding" }
    if (game.optionalRadarRules && !radar.hasOwnRadarLock(game, launcher.id, target.id))
        return { valid: false, reason: "target_not_radar_locked" }
    const family = validFamily(game, launcher)
    if (!family) return { valid: false, reason: "missing_rh_family" }
    if (!Number.isInteger(launcher.ammo?.rh) || launcher.ammo.rh < 1) return { valid: false, reason: "no_rh_ammo" }
    const loadout = launcher.weapons.rh
    if (!Number.isInteger(loadout.quantity) || loadout.quantity < 1 || loadout.quantity < launcher.ammo.rh)
        return { valid: false, reason: "invalid_rh_loadout" }
    const g = getRhGeometry(game, launcherId, targetId)
    if (!g || g.range === 0) return { valid: false, reason: "same_hex" }
    if (g.altitudeDifference > 3) return { valid: false, reason: "altitude" }
    if (g.targetAspectFromLauncher !== "front") return { valid: false, reason: "target_not_front" }
    return { valid: true, reason: null, family, geometry: g }
}
function getLegalRhTargets(game, launcherId) {
    return Array.isArray(game?.aircraft) ? game.aircraft.filter(a => validateRhLaunch(game, launcherId, a.id).valid).map(a => a.id) : []
}
function createRhGuidance(game, launcherId, targetId) {
    const check = validateRhLaunch(game, launcherId, targetId)
    if (!check.valid) return { valid: false, reason: check.reason, guidance: null }
    const serial = Number.isInteger(game.nextRhGuidanceId) ? game.nextRhGuidanceId : 1
    return { valid: true, reason: null, guidance: { id: `rh-${serial}`, launcherId, targetId,
        missileFamily: check.family, launchedTurn: game.turn, status: ACTIVE_STATUS, endedTurn: null, reason: null } }
}
function canAbortRhGuidance(game, player, launcherId) {
    const launcher = unit(game, launcherId), guidance = getActiveGuidanceByLauncher(game, launcherId)
    if (!launcher || launcher.owner !== player || !guidance) return false
    if (game.currentAircraftId !== launcherId || game.active !== player) return false
    return ["move_aircraft", "post_move_attack", "choose_attack_target", "rh_resolution", "rh_launch"].includes(game.phase)
}
function abortRhGuidance(game, launcherId, reason = "player_aborted") {
    const guidance = getActiveGuidanceByLauncher(game, launcherId)
    if (!guidance) return { valid: false, reason: "not_guiding", guidance: null }
    return { valid: true, reason: null, guidance: { ...guidance, status: "aborted", endedTurn: game.turn, reason } }
}
function validateRhResolution(game, guidance) {
    if (!guidance || guidance.status !== ACTIVE_STATUS) return { valid: false, reason: "not_guiding", roll: false }
    if (guidance.launchedTurn !== game.turn - 1) return { valid: false, reason: "wrong_turn", roll: false }
    const launcher = unit(game, guidance.launcherId), target = unit(game, guidance.targetId)
    if (!inPlay(launcher)) return { valid: false, reason: "launcher_unavailable", roll: false }
    if (!inPlay(target)) return { valid: false, reason: "target_unavailable", roll: false }
    const g = getRhGeometry(game, launcher.id, target.id)
    if (!g || g.targetAspectFromLauncher !== "front") return { valid: false, reason: "aspect", roll: false, geometry: g }
    if (!combat.validateRhGeometry(g.range, g.altitudeDifference))
        return { valid: false, reason: g.range < 4 ? "range" : "altitude", roll: false, geometry: g }
    const threshold = combat.getRhThreshold(guidance.missileFamily, g.range)
    if (!Number.isInteger(threshold)) return { valid: false, reason: "no_threshold", roll: false, geometry: g }
    return { valid: true, reason: null, roll: true, geometry: g, threshold, family: guidance.missileFamily }
}
function resolveRhRoll(threshold, roll) { return combat.resolveMissileRoll(threshold, roll) }

module.exports = { ACTIVE_STATUS, TERMINAL_STATUSES, getActiveGuidanceByLauncher, isAircraftGuiding,
    getRhGeometry, getLegalRhTargets, validateRhLaunch, createRhGuidance, canAbortRhGuidance,
    abortRhGuidance, validateRhResolution, resolveRhRoll }
