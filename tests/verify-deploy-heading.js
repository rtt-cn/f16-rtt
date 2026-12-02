"use strict"
// 部署阶段：边缘格的航向必须过滤（多张地图拼图时按总图数判）
//
// bug 现场：飞机停在最上排时，朝北的方向会直接走出地图，
// 但 deploy_heading 无条件给 1-6，玩家能选一个越界航向部署下去。
//
// 实现里有两个坑，都用断言钉住：
//   ① 部署阶段 unit.position 还是 null，位置在 game.pendingDeploymentHex
//   ② 纸面编号 1-6 与内部编号不是一套：纸面 1..5 -> 内部 1..5，纸面 6 -> 内部 0
const assert = require("assert")
const rules = require("../rules.js")
const geometry = require("../modules/map-geometry.js")

const SC = "贝卡高原"
const g = rules.setup(20261016, SC, {})
const u = g.aircraft[0]
g.currentAircraftId = u.id; g.active = u.owner; g.phase = "deploy_heading"

const mapCount = (g.mapCount || 1) + (g.boardExtension || 0)

function offered(code) {
    g.pendingDeploymentHex = code
    return rules.view(g, u.owner).actions.deploy_heading
}
function expected(code) {
    const pos = geometry.paperHexToLogical(0, code)
    return [1, 2, 3, 4, 5, 6].filter(p =>
        geometry.isInsideNumberedMap(geometry.neighbor(pos, geometry.paperHeadingToInternal(p)), mapCount))
}

// ① 地图正中：六个方向全在图内 -> 六个都给
const center = offered("1515")
assert.equal(center.length, 6, "中央格应给全部六个航向，实得 " + JSON.stringify(center))
assert.deepEqual(center.slice().sort((a, b) => a - b), expected("1515").sort((a, b) => a - b))

// ② 三个角：各自只给朝内的那几个
for (const code of ["0101", "0118", "2918"]) {
    const got = offered(code).slice().sort((a, b) => a - b)
    const want = expected(code).sort((a, b) => a - b)
    assert.deepEqual(got, want, code + " 的航向应为 " + JSON.stringify(want) + "，实得 " + JSON.stringify(got))
    assert(got.length < 6, code + " 在角上，不该给全部六个")
    assert(got.length > 0, code + " 至少要给一个能走的方向")
}

// ③ 编号换算本身（纸面 6 -> 内部 0）—— 这是上面那个 bug 的根
assert.equal(geometry.paperHeadingToInternal(6), 0)
assert.equal(geometry.paperHeadingToInternal(1), 1)
assert.equal(geometry.paperHeadingToInternal(5), 5)

// ④ 选一个越界航向应当被拒
g.pendingDeploymentHex = "0101"
const off = [1, 2, 3, 4, 5, 6].filter(p => !expected("0101").includes(p))
if (off.length) assert.throws(() => rules.action(g, u.owner, "deploy_heading", off[0]))

console.log("verify-deploy-heading: 中央给六个、角上按图内过滤、纸面/内部编号换算 全部通过")
