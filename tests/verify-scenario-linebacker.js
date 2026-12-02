"use strict"
const assert = require("assert")
const rules = require("../rules.js")
const geometry = require("../modules/map-geometry.js")
const { getScenario } = require("../data/scenarios.js")

const config = getScenario("linebacker")
assert(config); assert.equal(config.number, 3); assert.equal(config.turnLimit, 25)
assert.deepStrictEqual(config.maps.map(map => map.id), ["A", "B", "C"])
const game = rules.setup(3, "后卫行动", {})
assert.deepStrictEqual(game.aircraft.map(unit => unit.aircraftTypeId), ["mig-21", "mig-21", "mig-19", "mig-19", "f-4", "f-4", "f-4", "f-4"])
assert.equal(game.aircraft[0].altitude, game.aircraft[1].altitude)
assert.equal(game.aircraft[2].altitude, game.aircraft[3].altitude)
for (const unit of game.aircraft.slice(0, 4)) {
    assert.deepStrictEqual(unit.weapons.hs, { family: "ussr", quantity: 2 }); assert.equal(unit.ammo.hs, 2)
}
for (const unit of game.aircraft.slice(4)) {
    assert.equal(unit.aircraftTypeId, "f-4"); assert.equal(unit.scenarioAircraftId, "f-4j")
    assert.equal(unit.gunClass, null); assert.equal(unit.ammo.gun, 0)
    assert.deepStrictEqual(unit.weapons.hs, { family: "us_mature", quantity: 4 })
    assert.deepStrictEqual(unit.weapons.rh, { family: "us_early", quantity: 4 })
    assert.deepStrictEqual(unit.initialAltitudeOptions, [15,16,17,18,19,20,21,22])
}

// 退出事件用的航向以前是写死的（1 和 2）。方向表 2026-10-15 修正后，
// 这两个航向指向的边反了，胜利判定就认不出来。
//
// 现在按"要从哪条边出去"推导：
//   剧本 3 的胜利条件写的是 { mapIndex: 2, edge: "right" }，
//   所以测试格必须放在**地图C 的右边**（列 29 附近）—— 放在列 01 根本出不了右边 ✗
//
// map-geometry 里 q = -column，出编号区之后列 0 是左边、列 30 是右边。
function exitTowards(unit, mapIndex, code, edge, damageState = "normal") {
    const from = geometry.paperHexToLogical(mapIndex, code)
    const wantRight = edge === "right"
    const heading = [0, 1, 2, 3, 4, 5].find(h => {
        const to = geometry.neighbor(from, h)
        if (geometry.isInsideNumberedMap(to, mapIndex)) return false
        const column = -to.q
        return wantRight ? column > 29 : column < 1
    })
    assert(heading !== undefined, "找不出朝 " + edge + " 侧的出图航向：" + code)
    unit.exited = true; unit.status = "exited"; unit.damageState = damageState
    unit.exitEvent = { from, to: geometry.neighbor(from, heading), heading }
}
const exitRight = (unit, mapIndex, code, damageState = "normal") =>
    exitTowards(unit, mapIndex, code, "right", damageState)
let g = rules.setup(4, "linebacker", {})
exitRight(g.aircraft[0], 2, "2905"); exitRight(g.aircraft[1], 2, "2910")
assert.equal(rules.evaluateScenarioVictory(g, { includeFallback: false }).result, "player1")
g = rules.setup(4, "linebacker", {}); exitRight(g.aircraft[0], 2, "2905"); exitRight(g.aircraft[1], 2, "2910", "damaged")
assert.equal(rules.evaluateScenarioVictory(g, { includeFallback: false }), null)
g = rules.setup(4, "linebacker", {}); exitRight(g.aircraft[0], 1, "2905"); exitRight(g.aircraft[1], 2, "2910")
assert.equal(rules.evaluateScenarioVictory(g, { includeFallback: false }), null)
g = rules.setup(4, "linebacker", {}); g.aircraft[0].status = "destroyed"; g.aircraft[1].status = "destroyed"
assert.equal(rules.evaluateScenarioVictory(g, { includeFallback: false }).result, "player2")
assert(rules.checkImmediateScenarioVictory(g)); assert.equal(g.phase, "game_over")

// Complete deployment, including player-selected F-4J altitudes.
const placements = ["0101", "0118", "2901", "2918", "1505", "1510", "2005", "2010"]
for (let i = 0; i < placements.length; i++) {
    rules.action(game, game.active, "deploy_hex", placements[i])
    if (i >= 4) { assert.deepStrictEqual(rules.view(game, game.active).actions.deploy_altitude, [15,16,17,18,19,20,21,22]); rules.action(game, game.active, "deploy_altitude", 15 + i - 4) }
    // 同上：从引擎给出的航向里挑，别硬编码（贴边的部署格会过滤掉朝外的方向）
const headingChoices = rules.view(game, game.active).actions.deploy_heading
assert(Array.isArray(headingChoices) && headingChoices.length, "总有可用航向")
rules.action(game, game.active, "deploy_heading", headingChoices[0])
}
assert.equal(game.phase, "choose_flight_state"); assert(game.aircraft.every(unit => unit.deployed))
assert.doesNotThrow(() => JSON.stringify(game))

console.log("verify-scenario-linebacker: roster, F-4J override, altitude choices, deployment and exact evacuation edge passed")
