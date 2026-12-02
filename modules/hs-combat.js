"use strict"

const geometry = require("./map-geometry.js")
const combat = require("./combat.js")
const { classifyRelativeAspect } = require("./gun-combat.js")

function unit(game, id) { return game?.aircraft?.find(a => a.id === id) || null }
function inPlay(a) { return !!a && a.status !== "destroyed" && a.status !== "exited" && !a.crashed && !a.exited }
function getHsAttackGeometry(game, attackerId, targetId) {
    const attacker = unit(game, attackerId), target = unit(game, targetId)
    if (!attacker || !target || !attacker.position || !target.position) return null
    return { range: geometry.hexDistance(attacker.position, target.position),
        altitudeDifference: Math.abs(attacker.altitude - target.altitude),
        targetAspectFromAttacker: classifyRelativeAspect(attacker, target),
        attackerAspectFromTarget: classifyRelativeAspect(target, attacker) }
}
// 全向格斗弹（剧本 4/5/15/16）。
//
// 书：「这种导弹可以从任意方位对敌机发射。因此，只要敌机在本机的前方区域，
//      不管本机位于敌机的哪一个方位（即使不在后方区域）都可以发射导弹。
//      但是，高度层的限制不变。此外，如果在敌机后方区域以外发射，
//      命中判定时的骰子点数需要 +3。」
//
// 也就是：规则 14.1.1(2) 的 b)「本机在目标后方」这一条被取消，
// 改成一个 +3 的代价。a) 目标在前方、c) 高度差 ≤2 都照旧。
function isAllAspect(game, attacker) {
    const sides = game.scenarioConfig?.combatRules?.allAspectHs
    return Array.isArray(sides) && sides.includes(attacker.scenarioSide)
}

function validateHsAttack(game, attackerId, targetId) {
    const attacker = unit(game, attackerId), target = unit(game, targetId)
    if (!inPlay(attacker) || !inPlay(target)) return { valid: false, reason: "aircraft_not_in_play" }
    if (attacker.id === target.id || attacker.owner === target.owner) return { valid: false, reason: "not_enemy" }
    if (game.rhGuidance?.some(g => g.status === "guiding" && g.launcherId === attacker.id)) return { valid: false, reason: "guiding_rh" }
    if (!attacker.readyForAttack) return { valid: false, reason: "not_attack_window" }
    if (attacker.attackUsedThisTurn) return { valid: false, reason: "attack_already_used" }
    const loadout = attacker.weapons?.hs
    if (!loadout || typeof loadout.family !== "string") return { valid: false, reason: "missing_hs_family" }
    const ammo = attacker.ammo?.hs
    if (!Number.isInteger(ammo) || ammo < 1) return { valid: false, reason: "no_hs_ammo" }
    if (!Number.isInteger(loadout.quantity) || loadout.quantity < ammo || loadout.quantity < 1)
        return { valid: false, reason: "invalid_hs_loadout" }
    if (!Number.isInteger(attacker.hsCapacity) || loadout.quantity > attacker.hsCapacity)
        return { valid: false, reason: "hs_capacity" }
    const g = getHsAttackGeometry(game, attackerId, targetId)
    if (!g || g.range < 1) return { valid: false, reason: "same_hex" }
    if (g.altitudeDifference > 2) return { valid: false, reason: "altitude" }
    if (g.targetAspectFromAttacker !== "front") return { valid: false, reason: "target_not_front" }
    const allAspect = isAllAspect(game, attacker)
    if (!allAspect && g.attackerAspectFromTarget !== "rear") return { valid: false, reason: "attacker_not_rear" }
    const threshold = combat.getHsThreshold(loadout.family, g.range)
    if (!Number.isInteger(threshold)) return { valid: false, reason: "no_threshold" }
    // 全向弹从后方区域**以外**发射：骰点 +3（这是加在判定上的代价，不是射程修正）
    const allAspectPenalty = allAspect && g.attackerAspectFromTarget !== "rear" ? 3 : 0
    return { valid: true, reason: null, geometry: g, threshold, family: loadout.family, allAspect, allAspectPenalty }
}
function getLegalHsTargets(game, attackerId) {
    return game.aircraft.filter(target => validateHsAttack(game, attackerId, target.id).valid).map(target => target.id)
}
module.exports = { getHsAttackGeometry, validateHsAttack, getLegalHsTargets }
