"use strict"
// ===========================================================================
// 导弹机制全覆盖（规则 14.0 / 14.1 / 14.2 / 15.1）
//
// 目的：把导弹相关规则**逐条**变成断言，而不是靠整局跑一遍"看着没报错"。
//   14.0(2) 一回合只能发一枚
//   14.1.1   HS 发射条件 a) 目标在前方  b) 本机在目标后方  c) 高度差 <= 2
//   14.1.2   HS 命中判定 roll <= 标准值 -> 击落
//   14.2.1   RH 发射条件 目标在前方、高度差 <= 3
//   14.2(2)  发射 RH 时把锁定标记放上目标（基本规则 = 自动锁定）
//   14.2(3)  导引中的飞机本回合不能攻击
//   14.2(4)  中止导引 -> 取下锁定标记、恢复可攻击
//   14.2(6)  命中判定时取下锁定标记（无论成败）
//   15.1(1)  可选雷达锁定：未锁定不能发 RH；锁定给机炮 -1
//   剧本特例 allAspectHs：取消条件 b，但在后方区以外发射要 +3
// ===========================================================================
const assert = require("assert")
const rules = require("../rules.js")
const geometry = require("../modules/map-geometry.js")
const combat = require("../modules/combat.js")
const rh = require("../modules/rh-missile.js")
const hs = require("../modules/hs-combat.js")

let checks = 0
function ok(label, fn) { fn(); checks++; }

// --- 通用夹具：把我方 A 摆好、敌方 B 摆在 A 正前方 dist 格 ---
function place(A, B, dist, dh) {
    const start = geometry.paperHexToLogical(0, "1510")
    A.position = start; A.heading = 0; A.altitude = 15
    A.status = "normal"; A.exited = false; A.crashed = false
    let p = start
    for (let i = 0; i < dist; i++) p = geometry.neighbor(p, 0)
    B.position = p; B.heading = 0; B.altitude = 15 + (dh || 0)
    B.status = "normal"; B.exited = false; B.crashed = false
}

const SC = "贝卡高原"
function fresh(options) {
    const g = rules.setup(20261016, SC, options || {})
    const A = g.aircraft.find(a => a.weapons && a.weapons.rh && a.weapons.rh.family && (a.ammo.rh || 0) > 0 && a.weapons.hs && (a.ammo.hs || 0) > 0)
    const B = g.aircraft.find(a => a.owner !== A.owner && a.status !== "destroyed")
    g.rhGuidance = []; g.rhHistory = []; g.radarLocks = []; g.radarLockHistory = []; g.radarLockHistory = []
    // RH 的校验要求 phase = "rh_launch"；HS/机炮走 post_move_attack + readyForAttack。
    // 夹具统一给 rh_launch，HS 那几条断言里再自己把 readyForAttack 打开即可 ——
    // hs.validateHsAttack 不看 phase，只看 readyForAttack ✓
    g.turn = 3; g.phase = "rh_launch"; g.currentAircraftId = A.id; g.active = A.owner
    A.attackUsedThisTurn = false; A.readyForAttack = true; A.readyForGunAttack = true
    return { g, A, B }
}

// ===== 14.1.1 HS 发射条件 =====
ok("HS 三个条件全满足时可以发射", () => {
    const { g, A, B } = fresh()
    place(A, B, 3)
    // 目标在 A 正前方、A 在 B 正后方（B 朝向与 A 同向 = 背对）
    B.heading = 0
    A.readyForAttack = true
    const v = hs.validateHsAttack(g, A.id, B.id)
    assert.equal(v.valid, true, "应可发射: " + v.reason)
})
ok("HS 条件 a 不满足（目标在侧后方）时不可发射", () => {
    const { g, A, B } = fresh()
    place(A, B, 3)
    B.position = geometry.neighbor(A.position, 3)   // 挪到侧后
    A.readyForAttack = true
    const v = hs.validateHsAttack(g, A.id, B.id)
    assert.equal(v.valid, false)
    assert.equal(v.reason, "target_not_front")
})
ok("HS 条件 b 不满足（目标面对我）时不可发射", () => {
    const { g, A, B } = fresh()
    place(A, B, 3)
    B.heading = 3                                   // 目标机头朝我
    A.readyForAttack = true
    const v = hs.validateHsAttack(g, A.id, B.id)
    assert.equal(v.valid, false)
    assert.equal(v.reason, "attacker_not_rear")
})
ok("HS 高度差 3 超过上限 2 时不可发射", () => {
    const { g, A, B } = fresh()
    place(A, B, 3, 3)
    A.readyForAttack = true
    const v = hs.validateHsAttack(g, A.id, B.id)
    assert.equal(v.valid, false)
})

// ===== 14.1.2 HS 命中判定 roll <= threshold =====
ok("HS 判定：roll <= 标准值 击落，否则未命中", () => {
    assert.equal(combat.resolveMissileRoll(5, 5), "destroyed")
    assert.equal(combat.resolveMissileRoll(5, 4), "destroyed")
    assert.equal(combat.resolveMissileRoll(5, 6), "miss")
})
ok("HS 几何：最短 1 格、高度差 <= 2", () => {
    assert.equal(combat.validateHsGeometry(1, 0), true)
    assert.equal(combat.validateHsGeometry(0, 0), false)
    assert.equal(combat.validateHsGeometry(5, 2), true)
    assert.equal(combat.validateHsGeometry(5, 3), false)
})

// ===== 14.2 RH 发射条件 =====
ok("RH 四个条件满足时可以发射（距离 >= 4）", () => {
    const { g, A, B } = fresh()
    place(A, B, 6)
    const v = rh.validateRhLaunch(g, A.id, B.id)
    assert.equal(v.valid, true, "应可发射: " + v.reason)
})
ok("RH 发射条件只有两条（前方 + 高度差<=3），射程不在发射时校验", () => {
    // 规则 14.2.1(1) 原文只列了 a) 前方区域  b) 高度落差 <= 3 —— 没有最短射程。
    // 射程是**判定阶段**的约束（validateRhResolution 里查 range < 4）。
    // 所以"距离 3 发射"在发射时是合法的，只有到判定时才因射程不足而自动解除 ✓
    const { g, A, B } = fresh()
    place(A, B, 3)
    const v = rh.validateRhLaunch(g, A.id, B.id)
    assert.equal(v.valid, true, "发射时不查射程: " + v.reason)
    // 真发出去，然后在下个回合判定时应当因射程不足而取消
    let g2 = rules.action(g, A.owner, "rh_target", B.id)
    g2.turn = 4; g2.phase = "rh_resolution"; g2.currentAircraftId = A.id; g2.active = A.owner
    const gd = g2.rhGuidance.find(x => x.status === "guiding")
    const rv = rh.validateRhResolution(g2, gd)
    assert.equal(rv.valid, false, "距离 3 判定时应不合法")
    assert.equal(rv.reason, "range", "原因应为射程: " + rv.reason)
    g2 = rules.action(g2, A.owner, "resolve_rh")
    assert.equal(g2.rhHistory.at(-1).status, "cancelled")
    assert.equal(g2.radarLocks.length, 0, "取消后标记也要取下")
})
ok("RH 高度差 4 超过上限 3 时不可发射", () => {
    const { g, A, B } = fresh()
    place(A, B, 6, 4)
    const v = rh.validateRhLaunch(g, A.id, B.id)
    assert.equal(v.valid, false)
    assert.equal(v.reason, "altitude")
})
ok("RH 几何：最短 4 格、高度差 <= 3", () => {
    assert.equal(combat.validateRhGeometry(4, 3), true)
    assert.equal(combat.validateRhGeometry(3, 0), false)
    assert.equal(combat.validateRhGeometry(4, 4), false)
})

// ===== 14.2(2) 发射即放锁定标记 =====
ok("发射 RH 自动放锁定标记（基本规则）", () => {
    const { g, A, B } = fresh()
    place(A, B, 6)
    const g2 = rules.action(g, A.owner, "rh_target", B.id)
    assert.equal(g2.radarLocks.length, 1, "应有 1 个锁定标记")
    assert.equal(g2.radarLocks[0].lockerId, A.id)
    assert.equal(g2.radarLocks[0].targetId, B.id)
    assert.equal(g2.radarLocks[0].status, "locked")
})
ok("发射 RH 扣弹药、记导引、清撤销栈", () => {
    const { g, A, B } = fresh()
    place(A, B, 6)
    const ammo0 = A.ammo.rh
    g.undo = [{ dummy: 1 }]
    const g2 = rules.action(g, A.owner, "rh_target", B.id)
    assert.equal(A.ammo.rh, ammo0 - 1, "应扣一枚")
    assert.equal(g2.rhGuidance.length, 1)
    assert.equal(g2.rhGuidance[0].status, "guiding")
    assert.equal(g2.undo.length, 0, "投骰后撤销栈应清空")
})

// ===== 14.2(3) 导引中不能攻击 =====
ok("导引 RH 期间本机不能攻击", () => {
    const { g, A, B } = fresh()
    place(A, B, 6)
    let g2 = rules.action(g, A.owner, "rh_target", B.id)
    A.attackUsedThisTurn = false; A.readyForAttack = true
    const v = hs.validateHsAttack(g2, A.id, B.id)
    assert.equal(v.valid, false)
    assert.equal(v.reason, "guiding_rh")
})

// ===== 14.2(4) 中止导引 =====
ok("中止导引取下锁定标记", () => {
    const { g, A, B } = fresh()
    place(A, B, 6)
    let g2 = rules.action(g, A.owner, "rh_target", B.id)
    g2.turn = 4; g2.phase = "rh_launch"; g2.currentAircraftId = A.id; g2.active = A.owner
    assert(rh.canAbortRhGuidance(g2, A.owner, A.id))
    g2 = rules.action(g2, A.owner, "abort_rh_guidance")
    assert.equal(g2.rhGuidance.length, 0)
    assert.equal(g2.rhHistory.at(-1).status, "aborted")
    assert.equal(g2.radarLocks.length, 0, "标记应取下")
})

// ===== 14.2(6) 命中判定 + 取下标记 =====
ok("RH 跨回合判定：能判、判完取标记、入历史", () => {
    const { g, A, B } = fresh()
    place(A, B, 6)
    let g2 = rules.action(g, A.owner, "rh_target", B.id)
    g2.turn = 4; g2.phase = "rh_resolution"; g2.currentAircraftId = A.id; g2.active = A.owner
    const gd = g2.rhGuidance.find(x => x.status === "guiding")
    assert(rh.validateRhResolution(g2, gd).valid)
    g2 = rules.action(g2, A.owner, "resolve_rh")
    assert.equal(g2.rhGuidance.length, 0, "导引应归档")
    assert.equal(g2.rhHistory.length, 1)
    assert(["hit", "missed"].includes(g2.rhHistory[0].status))
    assert.equal(g2.radarLocks.length, 0, "判定后应取下标记")
})
ok("目标脱离前方 -> 判定自动取消（不是硬判）", () => {
    const { g, A, B } = fresh()
    place(A, B, 6)
    let g2 = rules.action(g, A.owner, "rh_target", B.id)
    g2.turn = 4; g2.phase = "rh_resolution"; g2.currentAircraftId = A.id; g2.active = A.owner
    B.position = geometry.neighbor(A.position, 3)
    const gd = g2.rhGuidance.find(x => x.status === "guiding")
    assert.equal(rh.validateRhResolution(g2, gd).valid, false)
    g2 = rules.action(g2, A.owner, "resolve_rh")
    assert.equal(g2.rhHistory.at(-1).status, "cancelled")
    assert.equal(g2.radarLocks.length, 0)
})

// ===== 14.0(2) 一回合只能发一枚 =====
ok("导引中不能再发（already_guiding）", () => {
    const { g, A, B } = fresh()
    place(A, B, 6)
    const C = g.aircraft.find(a => a.owner !== A.owner && a.id !== B.id && a.status !== "destroyed")
    if (!C) return
    C.position = geometry.neighbor(B.position, 0)
    C.heading = 0; C.altitude = 15; C.status = "normal"; C.exited = false; C.crashed = false
    // 纯校验：手工挂一条导引，看门槛是否独立生效 ——
    // 不走 rules.action，避免把 ammo / attackUsedThisTurn 这些状态搅进来
    A.attackUsedThisTurn = false
    assert.equal(rh.validateRhLaunch(g, A.id, C.id).valid, true, "无导引时应可发")
    g.rhGuidance.push({ id: "rh-x", launcherId: A.id, targetId: B.id, missileFamily: "ussr", launchedTurn: 3, status: "guiding" })
    assert.equal(rh.validateRhLaunch(g, A.id, C.id).reason, "already_guiding")
    g.rhGuidance = []
    assert.equal(rh.validateRhLaunch(g, A.id, C.id).valid, true, "清掉导引后应恢复")
})

ok("本回合已攻击过就不能再发（attack_already_used）", () => {
    const { g, A, B } = fresh()
    place(A, B, 6)
    const C = g.aircraft.find(a => a.owner !== A.owner && a.id !== B.id && a.status !== "destroyed")
    if (!C) return
    C.position = geometry.neighbor(B.position, 0)
    C.heading = 0; C.altitude = 15; C.status = "normal"; C.exited = false; C.crashed = false
    A.attackUsedThisTurn = true
    assert.equal(rh.validateRhLaunch(g, A.id, C.id).reason, "attack_already_used")
    A.attackUsedThisTurn = false
    assert.equal(rh.validateRhLaunch(g, A.id, C.id).valid, true)
})

ok("弹药为 0 时不能发（no_rh_ammo）", () => {
    const { g, A, B } = fresh()
    place(A, B, 6)
    A.ammo.rh = 0
    assert.equal(rh.validateRhLaunch(g, A.id, B.id).reason, "no_rh_ammo")
})

ok("发射 RH 会清空撤销栈（不能靠撤销重掷导弹故障）", () => {
    const { g, A, B } = fresh()
    place(A, B, 6)
    g.undo = [{ dummy: 1 }, { dummy: 2 }]
    const g2 = rules.action(g, A.owner, "rh_target", B.id)
    assert.equal(g2.undo.length, 0, "投过骰就该清空撤销栈")
})

// ===== 15.1 可选雷达锁定 =====
ok("可选规则：没锁定就不能发 RH", () => {
    const { g, A, B } = fresh({ optionalRadarRules: true })
    place(A, B, 6)
    const v = rh.validateRhLaunch(g, A.id, B.id)
    assert.equal(v.valid, false)
    assert.equal(v.reason, "target_not_radar_locked", "原因: " + v.reason)
})
ok("可选规则：雷达锁定判定 —— 2D6 <= 雷达值才算成功（规则 15.1-3）", () => {
    const { g, A, B } = fresh({ optionalRadarRules: true })
    place(A, B, 6)
    const rv = A.radarValue
    assert(Number.isInteger(rv) && rv > 0, "这台要有雷达值")
    // 掷 [1,1] = 2，必定 <= 雷达值 -> 成功
    const r1 = rules._test.attemptRadarLock(g, A.id, B.id, [1, 1])
    assert.equal(r1.roll, 2)
    assert.equal(r1.result, "locked", "2 <= " + rv + " 应锁定成功")
    assert.equal(g.radarLocks.length, 1)
    assert.equal(g.radarLocks[0].status, "locked")
    // 锁定之后才允许发射
    const v = rh.validateRhLaunch(g, A.id, B.id)
    assert.equal(v.valid, true, "锁定后应可发射: " + v.reason)
})
ok("可选规则：2D6 > 雷达值 时锁定失败，且不能发射", () => {
    const { g, A, B } = fresh({ optionalRadarRules: true })
    place(A, B, 6)
    const rv = A.radarValue
    // 掷 [6,6] = 12，雷达值最大 11 -> 必定失败
    const r1 = rules._test.attemptRadarLock(g, A.id, B.id, [6, 6])
    if (r1.roll <= rv) return                        // 万一雷达值 >= 12 就跳过
    assert.equal(r1.result, "failed")
    assert.equal(g.radarLocks.length, 0, "失败不该留标记")
    assert.equal(rh.validateRhLaunch(g, A.id, B.id).valid, false)
})
ok("可选规则：锁定给机炮 -1 修正", () => {
    const { g, A, B } = fresh({ optionalRadarRules: true })
    place(A, B, 2)
    g.radarLocks = [{ id: "radar-x", lockerId: A.id, targetId: B.id, owner: A.owner, acquiredTurn: 3, status: "locked" }]
    A.readyForAttack = true; A.readyForGunAttack = true; A.attackUsedThisTurn = false
    A.ammo.gun = 2; A.gunAmmo = 2
    const res = rules._test.fireGun(g, A.id, B.id, [3, 3])
    assert.equal(res.rawRoll, 6)
    assert.equal(res.radarModifier, -1, "应带自身锁定 -1")
    assert.equal(res.roll, 5)
})
ok("基本规则：无锁定则无 -1 修正", () => {
    const { g, A, B } = fresh({ optionalRadarRules: false })
    place(A, B, 2)
    A.readyForAttack = true; A.readyForGunAttack = true; A.attackUsedThisTurn = false
    A.ammo.gun = 2; A.gunAmmo = 2
    const res = rules._test.fireGun(g, A.id, B.id, [3, 3])
    assert.equal(res.radarModifier, 0)
})

// ===== 剧本特例 allAspectHs =====
ok("全向格斗弹剧本：满足条件 a 即可发射（不需要在后方形）", () => {
    // 找任意一个开了 allAspectHs 的剧本
    let found = null
    for (const sc of rules.scenarios) {
        let g
        try { g = rules.setup(20261016, sc, {}) } catch (e) { continue }
        const sides = g.scenarioConfig?.combatRules?.allAspectHs
        if (Array.isArray(sides) && sides.length) { found = { sc, g, sides }; break }
    }
    if (!found) { return }                          // 没有这种剧本就跳过
    const { g, sides } = found
    const A = g.aircraft.find(a => sides.includes(a.scenarioSide) && a.weapons?.hs && (a.ammo.hs || 0) > 0)
    if (!A) return
    const B = g.aircraft.find(a => a.owner !== A.owner && a.status !== "destroyed")
    if (!B) return
    A.position = geometry.paperHexToLogical(0, "1510"); A.heading = 0; A.altitude = 15
    A.status = "normal"; A.exited = false; A.crashed = false
    B.position = geometry.neighbor(A.position, 0); B.position = geometry.neighbor(B.position, 0)
    B.heading = 3; B.altitude = 15; B.status = "normal"; B.exited = false; B.crashed = false
    A.readyForAttack = true; A.attackUsedThisTurn = false
    const v = hs.validateHsAttack(g, A.id, B.id)
    // 目标面对我 -> 基本规则不行；全向规则应当放行（条件 b 被 +3 取代）
    assert.equal(v.valid, true, "全向规则下应可发射: " + v.reason)
    assert.equal(v.allAspect, true)
    assert.equal(v.allAspectPenalty, 3, "不在后方区发射应带 +3")
})

console.log("verify-missile-mechanics: " + checks + " 组导弹规则断言全部通过")
