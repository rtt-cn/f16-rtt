"use strict"
const assert = require("assert")
const framework = require("../modules/scenario-framework.js")
const geometry = require("../modules/map-geometry.js")

assert.equal(framework.allPaperHexes("anywhere").length, 29 * 18)
assert.equal(framework.allPaperHexes("edge").length, 2 * 29 + 2 * 16)
assert.throws(() => framework.deploymentHexes({ mapCount: 1, aircraft: [] }, { deploymentRule: { mapIndex: 1, zone: "edge" } }))

const game = { mapCount: 3, aircraft: [] }
const unit = { owner: "Blue", deploymentRule: { mapIndex: 0, zone: "edge" } }
const choices = framework.deploymentHexes(game, unit)
assert(choices.includes("0101") && choices.includes("2918"))
assert(!choices.includes("1510"))
for (const code of choices) assert.equal(geometry.logicalToPaperHex(geometry.paperHexToLogical(0, code)).mapIndex, 0)
game.aircraft.push({ deployed: true, position: geometry.paperHexToLogical(0, "0101") })
assert(!framework.deploymentHexes(game, unit).includes("0101"))

console.log("verify-scenario-framework: generic map zones and deployment validation passed")
