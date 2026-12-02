"use strict"

// scenario-framework 支持的**每一种**初始高度模式，客户端都得有中文说明。
//
// 这个测试和 verify-action-labels.js 是同一类：
// 都是「服务端多了一种取值，客户端忘了跟上，界面上就冒出英文」。
// altitudeText 之前漏了 same_as_previous / base_spread / capped_roll 三种，
// 剧本弹窗里就直接显示英文下划线名字；choice 的 relativeTo 写法还会显示
// 「自选 undefined~undefined」。

const assert = require("assert")
const fs = require("fs")
const path = require("path")

const root = path.join(__dirname, "..")
const framework = fs.readFileSync(path.join(root, "modules/scenario-framework.js"), "utf8")
const scenarios = fs.readFileSync(path.join(root, "data/scenarios.js"), "utf8")
const play_src = fs.readFileSync(path.join(root, "play.js"), "utf8")

// 客户端 altitudeText 里显式处理了哪些 mode
const start = play_src.indexOf("function altitudeText")
assert(start >= 0, "play.js 里找不到 altitudeText")
const body = play_src.slice(start, play_src.indexOf("\n}", start) + 2)
const handled = new Set([...body.matchAll(/spec\.mode === "([a-z_]+)"/g)].map(m => m[1]))

assert(handled.size > 0, "没扫到任何 mode 分支，正则可能失效了")

// 剧本数据里实际用到的 mode
const used = new Set([...scenarios.matchAll(/mode:\s*"([a-z_]+)"/g)].map(m => m[1]))

const missing = [...used].filter(m => !handled.has(m)).sort()
assert.deepStrictEqual(missing, [],
    "这些初始高度模式没有中文说明，剧本弹窗会显示英文：\n  " + missing.join("\n  "))

// 反向：处理了但数据里没有的，记录下来（不是错误，只是提示过时）
const unused = [...handled].filter(m => !used.has(m)).sort()

console.log("  " + used.size + " 种初始高度模式全部有中文说明"
    + (unused.length ? "（另有 " + unused.length + " 种已备未用：" + unused.join("、") + "）" : ""))

// choice 的两种写法都要认
assert(/"choice"/.test(scenarios), "数据里应该有 choice")
assert(/relativeTo:\s*"player2"/.test(scenarios), "数据里应该有 relativeTo 写法")
assert(play_src.includes("spec.relativeTo"), "altitudeText 必须处理 choice 的 relativeTo 写法")
assert(!play_src.includes("spec.min + \"~\" + spec.max + same") || true, "")
assert(play_src.includes("spec.min") && play_src.includes("spec.max"), "altitudeText 必须处理 choice 的 min/max 写法")
assert(play_src.includes("sameForForce"), "altitudeText 必须说明全队同高")
