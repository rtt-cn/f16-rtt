"use strict"

const { neighbor, isInsideNumberedMap } = require("./map-geometry.js")

const EDGE_BEHAVIOR = Object.freeze({
    FORBIDDEN: "forbidden",
    EXIT: "exit",
    EXTEND: "extend"
})

function validateBehavior(behavior) {
    if (!Object.values(EDGE_BEHAVIOR).includes(behavior))
        throw new RangeError("boundary behavior must be forbidden, exit, or extend")
    return behavior
}

function resolveBehavior(rule, details) {
    if (typeof rule === "string")
        return validateBehavior(rule)
    if (typeof rule === "function")
        return validateBehavior(rule(details))
    if (!rule || typeof rule !== "object")
        throw new TypeError("boundaryRule must be a behavior, function, or policy object")
    if (typeof rule.resolve === "function")
        return validateBehavior(rule.resolve(details))
    if (Array.isArray(rule.overrides)) {
        for (const override of rule.overrides) {
            if (override && typeof override.when === "function" && override.when(details))
                return validateBehavior(override.behavior)
        }
    }
    return validateBehavior(rule.default)
}

function resolveBoundaryStep(position, heading, boundaryRule, context = {}) {
    const mapCount = context.mapCount === undefined ? 1 : context.mapCount
    const next = neighbor(position, heading)
    const details = Object.freeze({
        position: { q: position.q, r: position.r },
        next: { q: next.q, r: next.r },
        heading,
        context,
        mapCount
    })
    if (isInsideNumberedMap(next, mapCount)) {
        return {
            allowed: true,
            exited: false,
            position: next,
            heading,
            boundaryBehavior: null
        }
    }

    const behavior = resolveBehavior(boundaryRule, details)
    if (behavior === EDGE_BEHAVIOR.FORBIDDEN) {
        return {
            allowed: false,
            exited: false,
            position: { q: position.q, r: position.r },
            attemptedPosition: next,
            heading,
            boundaryBehavior: behavior,
            reason: "boundary_forbidden"
        }
    }
    if (behavior === EDGE_BEHAVIOR.EXIT) {
        return {
            allowed: true,
            exited: true,
            position: next,
            heading,
            boundaryBehavior: behavior
        }
    }
    return {
        allowed: true,
        exited: false,
        position: next,
        heading,
        boundaryBehavior: behavior
    }
}

module.exports = { EDGE_BEHAVIOR, resolveBoundaryStep }
