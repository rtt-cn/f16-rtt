"use strict"

// 服务端能发出来的每个动作，客户端都得有中文标签。
//
// 这个测试是被一个真 bug 逼出来的：剧本专属的 reveal_bombers / drop_bombs /
// take_upgrade / declare_ace 四个动作一直没进 actionLabel 表，
// 按钮上就原样显示英文下划线名字，而且在剧本 8 里要打好几个回合才碰得到，
// 人工测很容易漏。交叉核对两边是最省事的防复发办法。

const assert = require("assert")
const fs = require("fs")
const path = require("path")

const root = path.join(__dirname, "..")
const rules_src = fs.readFileSync(path.join(root, "rules.src.js"), "utf8")
const play_src = fs.readFileSync(path.join(root, "play.js"), "utf8")

// 服务端：add(actions, "xxx", ...) 里的动作名
// undo 是平台约定的动作名，模块在 newAction 里直接处理，不走 add(actions,…)，
// 所以扫描扫不到它，这里显式补进去。
const server_verbs = new Set(["undo"])
for (const m of rules_src.matchAll(/add\(actions,\s*"([a-z_]+)"/g)) server_verbs.add(m[1])

// 客户端：actionLabel 那张表里的键
const start = play_src.indexOf("function actionLabel")
assert(start >= 0, "play.js 里找不到 actionLabel")
const body = play_src.slice(start, play_src.indexOf("})[name] || name", start) + 1)
const labeled = new Set()
for (const m of body.matchAll(/([a-z_]+):\s*"/g)) labeled.add(m[1])

assert(server_verbs.size > 0, "没扫到任何服务端动作，正则可能失效了")

const missing = [...server_verbs].filter(v => !labeled.has(v)).sort()
assert.deepStrictEqual(missing, [],
    "这些动作没有中文标签，按钮上会显示英文：\n  " + missing.join("\n  "))

// 反向也查一遍：表里有、服务端却从没发过的多半是拼错了
const extra = [...labeled].filter(v => !server_verbs.has(v) && !/^(choose_flight_state|fire_gun|gun_target|move_forward|turn_left|turn_right|rudder_roll_left|rudder_roll_right|finish_move|skip_gun_attack|altitude_step)$/.test(v)).sort()
assert.deepStrictEqual(extra, [], "这些标签对不上任何服务端动作，可能拼错了：\n  " + extra.join("\n  "))

console.log("  " + server_verbs.size + " 个服务端动作全部有中文标签")
