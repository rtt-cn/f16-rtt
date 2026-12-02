"use strict"
const assert = require("assert")
const rules = require("../rules.js")
const { getScenario } = require("../data/scenarios.js")

const name = "巴基斯坦空战1988"
const config = getScenario("pakistan-air-war-1988")
assert(config); assert.equal(config.number, 13); assert.equal(config.turnLimit, 25)
assert.deepStrictEqual(config.maps.map(map => map.id), ["A", "B", "C"])
assert.equal(config.forces[0].aircraftType, "mig-23"); assert.equal(config.forces[1].aircraftType, "f-16")

const a = rules.setup(1988, name, {}), b = rules.setup(1988, "pakistan-air-war-1988", {})
assert.equal(a.scenarioId, "pakistan-air-war-1988"); assert.equal(a.mapCount, 3); assert.equal(a.turnLimit, 25)
assert.deepStrictEqual(a.aircraft.map(unit => unit.altitude), b.aircraft.map(unit => unit.altitude))
assert.deepStrictEqual(a.aircraft.map(unit => unit.aircraftTypeId), ["mig-23", "mig-23", "f-16", "f-16"])
assert.equal(a.aircraft[2].altitude, a.aircraft[3].altitude)
assert(a.aircraft.slice(0, 2).every(unit => unit.altitude >= 21 && unit.altitude <= 26))
assert(a.aircraft.slice(2).every(unit => unit.altitude >= 11 && unit.altitude <= 16))
for (const unit of a.aircraft.slice(0, 2)) {
    assert.deepStrictEqual(unit.weapons.hs, { family: "ussr", quantity: 2 }); assert.equal(unit.ammo.hs, 2)
    assert.deepStrictEqual(unit.weapons.rh, { family: "ussr", quantity: 2 }); assert.equal(unit.ammo.rh, 2)
}
for (const unit of a.aircraft.slice(2)) {
    assert.deepStrictEqual(unit.weapons.hs, { family: "us_mature", quantity: 4 }); assert.equal(unit.ammo.hs, 4)
    assert.equal(unit.weapons.rh, null); assert.equal(unit.ammo.rh, 0)
}
const offered = rules.view(a, a.active).actions.deploy_hex
assert(offered.includes("0101") && offered.includes("2918") && !offered.includes("1510"))
for (const [hex, heading] of [["0101", 2], ["0118", 2], ["2901", 5], ["2918", 5]]) {
    rules.action(a, a.active, "deploy_hex", hex); rules.action(a, a.active, "deploy_heading", heading)
}
assert.equal(a.turn, 1); assert.equal(a.phase, "choose_flight_state")
assert(a.aircraft.every(unit => unit.deployed && unit.position && Number.isInteger(unit.heading)))

function result(mutator) {
    const game = rules.setup(99, name, {}); mutator(game); game.turn = 25; game.phase = "end_turn"
    rules.finishScenario(game); return game.result
}
assert.equal(result(game => { game.aircraft[2].status = "destroyed" }), "player1")
assert.equal(result(game => { game.aircraft[0].status = "destroyed"; game.aircraft[1].status = "destroyed" }), "player2")
// ★ 原来这里断言的是"击落 2 架 + 损伤 1 架 -> draw" ✗ 那是**旧的错误条件**：
//   规则 13(5) 原文是「巴基斯坦需…击落**或损伤**苏联空军**全部**飞机才能获得胜利」——
//   注意是"或"，损伤一样算数。
//   苏联在剧本 13 里只有 2 架，所以只要两架都被击落**或**损伤，巴基斯坦就赢了 ✓
//   旧条件写的是 enemy_destroyed_at_least(count=2) + own_undamaged，把"损伤"整条漏掉，
//   于是打伤敌机不算战果，玩家明明打赢了却判平局 ✗
assert.equal(result(game => { game.aircraft[0].status = "destroyed"; game.aircraft[1].status = "damaged" }), "player2",
    "击落一架 + 损伤一架 = 打光全部，巴基斯坦应获判胜")
assert.equal(result(game => { game.aircraft[0].status = "damaged"; game.aircraft[1].status = "damaged" }), "player2",
    "两架全部损伤也算打光全部")
// 只打伤一架还不够
assert.equal(result(game => { game.aircraft[0].status = "damaged" }), "draw")
assert.equal(result(() => {}), "draw")
assert.doesNotThrow(() => JSON.stringify(a))

console.log("verify-scenario-pakistan-1988: roster, loadout, deployment, altitude and victory conditions passed")
