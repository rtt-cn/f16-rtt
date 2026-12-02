"use strict"
const assert = require("assert")
const special = require("../modules/special-maneuvers.js")
const gun = require("../modules/gun-combat.js")
const geometry = require("../modules/map-geometry.js")
const plan = { turnStartFlightStateId:"rapid_climb_straight", selectedFlightStateId:"rapid_climb_straight",
    heading:0, position:{q:-15,r:20}, altitude:15, movementRemaining:0, completed:false,
    specialManeuverCompleted:false, lastEntryDirection:0, visitedSteps:[] }
const aircraft = { status:"normal",damageState:"normal",exited:false,crashed:false }
const reversed = special.applyEndOfMoveManeuver(aircraft,plan,"immelmann")
assert.equal(reversed.heading,3); assert.equal(reversed.lastEntryDirection,0)
const game={aircraft:[{id:0,owner:"Blue",position:reversed.position,heading:reversed.heading,lastEntryDirection:reversed.lastEntryDirection,
    altitude:15,status:"normal",damageState:"normal",readyForAttack:true,attackUsedThisTurn:false,ammo:{gun:3},gunClass:"A"},
    {id:1,owner:"Red",position:reversed.position,heading:0,altitude:15,status:"normal",damageState:"normal"}]}
assert.equal(gun.classifyGunAspect(game,0,1),"rear","same-hex aspect must retain entry direction after reversal")
const forward=geometry.neighbor(reversed.position,reversed.heading)
assert.deepStrictEqual(forward,geometry.neighbor(reversed.position,3),"post-maneuver attacks use final heading")
console.log("verify-special-attack-integration: reversed attack heading and preserved same-hex entry direction passed")
