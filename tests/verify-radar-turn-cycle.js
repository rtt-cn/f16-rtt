"use strict"
const assert=require("assert")
const rules=require("../rules.js")
function choose(actions){
    for(const name of ["skip_attack","skip_rh_launch","resolve_rh","finish_move","move_forward","turn_left","turn_right"])
        if(actions[name])return [name,null]
    if(actions.flight_state)return ["flight_state",actions.flight_state.includes("level_straight")?"level_straight":actions.flight_state[0]]
    for(const name of ["movement_value","altitude_change","turn_value"])if(actions[name])return [name,actions[name][0]]
    if(actions.radar_target)return ["radar_target",actions.radar_target[0]]
    throw new Error("No deterministic radar action")
}
for(const enabled of [false,true]){
    const game=rules.setup(13,"Development Sandbox",{optionalRadarRules:enabled});let steps=0
    while(game.turn<=3&&steps++<500){const view=rules.view(game,game.active);assert(view.actions,`${enabled}/${game.turn}/${game.phase}`);const [v,n]=choose(view.actions);rules.action(game,game.active,v,n)}
    assert.equal(game.turn,4);assert(steps<500);assert.doesNotThrow(()=>JSON.stringify(game))
}
console.log("verify-radar-turn-cycle: optional radar off/on completed three deterministic turns without deadlock")
