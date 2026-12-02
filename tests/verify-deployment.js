"use strict"
const assert = require("assert")
const rules = require("../rules.js")
const geometry = require("../modules/map-geometry.js")
const game = rules.setup(4, rules.default_scenario, {})
assert.equal(game.active, game.player1Role)
assert.throws(() => rules.action(game, game.player2Role, "deploy_hex", "0101"))
assert.throws(() => rules.action(game, game.player1Role, "deploy_hex", "0001"))
rules.action(game, game.player1Role, "deploy_hex", "1515")
assert.throws(() => rules.action(game, game.player1Role, "deploy_heading", 0))
// 航向要从引擎**实际给出**的选项里挑 —— 部署格贴着地图边时，
// 朝外的方向会被过滤掉（那正是"边缘格不能选越界航向"这条规则）。
// 硬编码 6 会在某些部署格上落到越界方向，测试就假挂了。
const h1533 = rules.view(game, game.player1Role).actions.deploy_heading
assert(Array.isArray(h1533) && h1533.length, "总有可用的航向")
// 1515 在地图正中，六个方向全都朝图内 -> 六个都该给
assert.equal(h1533.length, 6, "地图中央六个航向都合法，实得 " + JSON.stringify(h1533))
// ★ 断言的是**编号对应关系**，不是某个写死的值：
//   纸面 1..5 -> 内部 1..5，纸面 6 -> 内部 0。
//   原来这里断言 heading === 0（即纸面 6），一旦选项顺序变了就假挂。
const paper = h1533[0]
rules.action(game, game.player1Role, "deploy_heading", paper)
assert.equal(game.aircraft[0].heading, geometry.paperHeadingToInternal(paper),
    "纸面航向 " + paper + " 应换算成内部 " + geometry.paperHeadingToInternal(paper))
rules.action(game, game.player1Role, "deploy_hex", "2515"); rules.action(game, game.player1Role, "deploy_heading", 1)
assert.equal(game.active, game.player2Role)
const choices = rules.view(game, game.active).actions.deploy_hex
// 剧本书剧本 1：「需要离 MiG-15 距离 5 格以外的格子配置」—— 5 格合法，4 格不合法
assert(choices.includes("1510"), "distance 5 must be legal")
assert(!choices.includes("1511"), "distance 4 must be illegal")
assert(choices.includes("1509"), "distance 6 must be legal")
assert.equal(geometry.hexDistance(game.aircraft[0].position, geometry.paperHexToLogical(0, "1510")), 5)
assert.equal(geometry.hexDistance(game.aircraft[0].position, geometry.paperHexToLogical(0, "1509")), 6)
rules.action(game, game.player2Role, "deploy_hex", "1509"); rules.action(game, game.player2Role, "deploy_heading", 2)
rules.action(game, game.player2Role, "deploy_hex", "0509"); rules.action(game, game.player2Role, "deploy_heading", 3)
assert.equal(game.turn, 1); assert.equal(game.phase, "choose_flight_state")
assert(game.aircraft.every(x => x.deployed && x.heading >= 0 && x.heading <= 5))
console.log("verify-deployment: order, ownership, map validation, paper headings and distance 5 passed")
