"use strict"
// RH 导弹全链路：发射 -> 锁定标记 -> 跨回合 -> 判定 -> 标记取下
//
// 这条链路以前**没有任何测试覆盖** —— 单机跑整局时 RH 全走了"中止导引"
// （因为脚本贴身到距离 1，而 RH 最小射程是 4），resolve_rh 一次都没跑到。
// 所以这里专门构造超视距局面，把每一步都钉住。
const assert = require("assert")
const rules = require("../rules.js")
const geometry = require("../modules/map-geometry.js")
const rh = require("../modules/rh-missile.js")

function fixture(options) {
    const g = rules.setup(20261016, "贝卡高原", options || {})
    const a = g.aircraft.find(x => x.weapons && x.weapons.rh && x.weapons.rh.family && (x.ammo.rh || 0) > 0)
    const b = g.aircraft.find(x => x.owner !== a.owner && x.status !== "destroyed")
    assert(a && b, "剧本需要有载 RH 的机和一个对手")
    const start = geometry.paperHexToLogical(0, "1510")
    let p = start
    for (let i = 0; i < 6; i++) p = geometry.neighbor(p, 0)
    Object.assign(a, { position: start, heading: 0, altitude: 15, status: "normal", exited: false, crashed: false, attackUsedThisTurn: false })
    Object.assign(b, { position: p, heading: 0, altitude: 15, status: "normal", exited: false, crashed: false })
    g.turn = 3; g.phase = "rh_launch"; g.currentAircraftId = a.id; g.active = a.owner
    g.rhGuidance = []; g.rhHistory = []; g.radarLocks = []; g.radarLockHistory = []
    return { g, a, b }
}

// ① 发射校验：距离 6、同高度、目标在正前方 -> 合法
let f = fixture()
assert.equal(rh.validateRhLaunch(f.g, f.a.id, f.b.id).valid, true)
// 太近（同格）不合法
const near = fixture(); near.b.position = near.a.position
assert.equal(rh.validateRhLaunch(near.g, near.a.id, near.b.id).valid, false)
// 目标不在正前方不合法
const off = fixture(); off.b.position = geometry.neighbor(off.a.position, 3)
assert.equal(rh.validateRhLaunch(off.g, off.a.id, off.b.id).valid, false)

// ② 发射：计划入队、弹药递减、**锁定标记自动放置**（规则 14.2(2) + 15.1(1)）
f = fixture()
const ammo0 = f.a.ammo.rh
f.g = rules.action(f.g, f.a.owner, "rh_target", f.b.id)
assert.equal(f.g.rhGuidance.length, 1, "发射后应有一条导引")
assert.equal(f.g.rhGuidance[0].status, "guiding")
assert.equal(f.a.ammo.rh, ammo0 - 1, "发射应扣一枚 RH")
assert.equal(f.g.radarLocks.length, 1, "基本规则下发射即自动放锁定标记")
assert.equal(f.g.radarLocks[0].lockerId, f.a.id)
assert.equal(f.g.radarLocks[0].targetId, f.b.id)

// ③ 跨回合判定：目标仍在正前方、距离合法 -> 能判；判完锁定标记按 14.2(6) 取下
f = fixture()
f.g = rules.action(f.g, f.a.owner, "rh_target", f.b.id)
f.g.turn = 4; f.g.phase = "rh_resolution"; f.g.currentAircraftId = f.a.id; f.g.active = f.a.owner
const gd = f.g.rhGuidance.find(x => x.status === "guiding")
assert(gd, "应还有进行中的导引")
assert.equal(rh.validateRhResolution(f.g, gd).valid, true)
f.g = rules.action(f.g, f.a.owner, "resolve_rh")
assert.equal(f.g.rhGuidance.length, 0, "判定后导引应归档")
assert.equal(f.g.rhHistory.length, 1)
assert(["hit", "missed"].includes(f.g.rhHistory[0].status), "终态只能是命中或未命中")
assert.equal(f.g.radarLocks.length, 0, "判定后锁定标记应取下（规则 14.2(6)）")
assert.equal(f.g.radarLockHistory.length, 1, "取下的标记应进历史")

// ④ 目标跑了（脱离正前方）-> 判定时自动取消，而不是硬判
f = fixture()
f.g = rules.action(f.g, f.a.owner, "rh_target", f.b.id)
f.g.turn = 4; f.g.phase = "rh_resolution"; f.g.currentAircraftId = f.a.id; f.g.active = f.a.owner
f.b.position = geometry.neighbor(f.a.position, 3)   // 挪到侧后方
const gd2 = f.g.rhGuidance.find(x => x.status === "guiding")
assert.equal(rh.validateRhResolution(f.g, gd2).valid, false, "目标脱离前方时不该能判定")
f.g = rules.action(f.g, f.a.owner, "resolve_rh")
assert.equal(f.g.rhHistory.at(-1).status, "cancelled", "应记为取消")
assert.equal(f.g.radarLocks.length, 0, "取消后锁定标记也要取下（规则 14.2(4)）")

// ⑤ 中止导引：玩家主动撤 -> 标记取下、恢复可攻击
//    中止要求当前就是这架在 RH 发射阶段行动（canAbortRhGuidance 会查
//    phase / currentAircraftId / active），发射完要把它摆回来 ✓
f = fixture()
f.g = rules.action(f.g, f.a.owner, "rh_target", f.b.id)
f.g.turn = 4; f.g.phase = "rh_launch"; f.g.currentAircraftId = f.a.id; f.g.active = f.a.owner
assert(rh.canAbortRhGuidance(f.g, f.a.owner, f.a.id), "导引中应可中止")
f.g = rules.action(f.g, f.a.owner, "abort_rh_guidance")
assert.equal(f.g.rhGuidance.length, 0)
assert.equal(f.g.rhHistory.at(-1).status, "aborted")
assert.equal(f.g.radarLocks.length, 0, "中止导引应取下锁定标记（规则 14.2(4)）")

console.log("verify-rh-lifecycle: launch, lock marker, cross-turn resolution, cancel and abort all passed")
