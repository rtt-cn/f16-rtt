"use strict"

const data = require("../data.js")

function valid_integer(value) {
    return Number.isInteger(value) && value >= 0
}

function threshold_for(entries, range) {
    if (!Array.isArray(entries) || !valid_integer(range))
        return null
    const cell = entries.find(item =>
        item && item.range &&
        range >= item.range.min &&
        (item.range.max === null || range <= item.range.max)
    )
    return cell && (cell.threshold === null || Number.isInteger(cell.threshold))
        ? cell.threshold
        : null
}

function getGunThreshold(gunClass, aspect, range) {
    const entries = data.combat_tables.gun.entries
    if (typeof gunClass !== "string" || typeof aspect !== "string")
        return null
    return entries[gunClass] && entries[gunClass][aspect]
        ? threshold_for(entries[gunClass][aspect], range)
        : null
}

function getHsThreshold(missileClass, range) {
    const entries = data.combat_tables.hs.entries
    return typeof missileClass === "string" && entries[missileClass]
        ? threshold_for(entries[missileClass], range)
        : null
}

function getRhThreshold(missileClass, range) {
    const entries = data.combat_tables.rh.entries
    return typeof missileClass === "string" && entries[missileClass]
        ? threshold_for(entries[missileClass], range)
        : null
}

function resolveGunRoll(threshold, roll) {
    if (!valid_integer(threshold) || !valid_integer(roll))
        return null
    if (roll < threshold)
        return "destroyed"
    return roll === threshold ? "damaged" : "miss"
}

function resolveMissileRoll(threshold, roll) {
    if (!valid_integer(threshold) || !valid_integer(roll))
        return null
    return roll <= threshold ? "destroyed" : "miss"
}

function valid_geometry(range, altitudeDifference, minimumRange, maximumAltitudeDifference) {
    return valid_integer(range) &&
        range >= minimumRange &&
        Number.isInteger(altitudeDifference) &&
        Math.abs(altitudeDifference) <= maximumAltitudeDifference
}

function validateHsGeometry(range, altitudeDifference) {
    return valid_geometry(range, altitudeDifference, 1, 2)
}

function validateRhGeometry(range, altitudeDifference) {
    return valid_geometry(range, altitudeDifference, 4, 3)
}

module.exports = {
    getGunThreshold,
    getHsThreshold,
    getRhThreshold,
    resolveGunRoll,
    resolveMissileRoll,
    validateHsGeometry,
    validateRhGeometry
}
