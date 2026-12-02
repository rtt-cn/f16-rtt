"use strict"

const geometry = require("./map-geometry.js")
const combat = require("./combat.js")

function unit(game, id) {
    return game && Array.isArray(game.aircraft) ? game.aircraft.find(a => a.id === id) : null
}
// ★ 必须同时要求**有有效坐标**。
//
// 延迟登场的增援（entryTurn > 1）建队时 position 是 null，
// status 也不是 destroyed/exited —— 老写法把它当成"在场上"，
// 后面 hexDistance(attacker.position, target.position) 就抛
// "position must be an axial coordinate object"。
//
// 症状：带增援的剧本（滚雷行动 / 安哥拉内战 / 温州空战 / 埃厄空战 / 击落戴维斯）
// 一推到"打完一架、该算可攻击武器"的时候就整个卡住 ✗
// 不带增援的剧本碰不到 —— 所以一直没被发现。
function hasPosition(a) {
    return !!a && !!a.position && Number.isInteger(a.position.q) && Number.isInteger(a.position.r)
}
function inPlay(a) {
    return !!a && a.status !== "destroyed" && !a.crashed && !a.exited && a.status !== "exited" && hasPosition(a)
}
// 目标在飞机的**哪个方位**。
//
// ★ 2026-10-15 修正：原来写的是"看目标是否正好落在六条射线上"，
//   不在射线上就返回 null —— 而 null 会让 validateGunAttack 判
//   "unsupported_aspect"，等于**打不到那些格子** ✗
//
//   但规则书 4.1(4) 的原图很清楚：区域是从飞机出发的 **60° 扇形**，
//   边界是一条直线、会直接切过六角格。所以方位是**按角度分**的，
//   每一格都有归属，不存在"判不出来"的格子。
//
//   六个扇形的**中心**正好是六个六角方向（0/60/…/300°），边界落在 30°+60°k。
//   所以算法就是：求"从飞机指向目标"的方位角，除以 60 取整。
//   这和界面上那张方位示意图**用的是同一条规则**，两边不会各说各话。
//
//   正好落在边界上（30°+60°k）的格子会稳定地倒向一侧，不会随机跳。
function rayDirection(from, to) {
    const distance = geometry.hexDistance(from, to)
    if (!Number.isInteger(distance) || distance < 1) return null
    // 轴向坐标 -> 屏幕位移。方向索引和 DIRECTION_VECTORS 一致：
    // 0=北(上) 1=东北(右上) 2=东南(右下) 3=南(下) 4=西南(左下) 5=西北(左上)
    // 轴向坐标 -> 屏幕位移。和 map-renderer 的换算保持一致：
    //   x = padding + size + (column-1)*1.5*size，而 column = -q
    //   -> **q 越大，屏幕越靠左**（这里原来写反了，六个斜向全镜像 ✗）
    //   y 随 globalRow 走，globalRow = r - ceil(column/2) + 1 ≈ r + q/2
    // 列号 = -q（所以 q 越大越靠左）；列距 1.5R，行距 √3R，跨列错半行。
    //
    // ★ 这两个长度单位必须都换算成**像素**再算角度。
    //   之前 dx 用列距、dy 用行数，比例不对 —— 六个邻居算出来是
    //   0° / 63.4° / 116.6° / 180° / 243.4° / 296.6°，
    //   而它们本该正好是 0/60/120/180/240/300°。
    //   扇形中心差 3.4°，越往外偏得越多，整张图就斜了 ✗
    const dq = to.q - from.q, dr = to.r - from.r
    const dx = -dq * 1.5
    const dy = (dr + dq / 2) * Math.sqrt(3)
    const deg = (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360

    // ★ 分档。边界在 30°+60°k —— 而六角格里**真的有格子正好落在边界上**
    //   （距离 2 的 (-1,-1) 在 +30°，它自己的镜像 (1,-2) 在 330°）。
    //
    //   直接用 Math.round 会不对称：
    //     Math.round(0.5) = 1        -> 30°  归 1（东北）
    //     Math.round(5.5) = 6 -> 0   -> 330° 归 0（北）     ✗ 一对镜像给了两个方向
    //
    //   所以半整数要**统一朝 0..6 的中间**倒：0.5 进到 1、5.5 退到 5，
    //   这样 30° 和 330° 分别归东北和西北 —— 互为镜像 ✓
    const x = deg / 60
    const base = Math.floor(x)
    const frac = x - base
    if (frac < 0.5 - 1e-9) return base % 6
    if (frac > 0.5 + 1e-9) return (base + 1) % 6
    // 正好落在边界上时（30° / 90° / … / 330°），按**区域更靠前**的一侧算：
    //   前方 > 前侧 > 后侧 > 后方
    //
    //   base 0 ( 30°) 前方 / 前侧右   -> 0  前方
    //   base 1 ( 90°) 前侧右 / 后侧右 -> 1  前侧右
    //   base 2 (150°) 后侧右 / 后方   -> 2  后侧右
    //   base 3 (210°) 后方 / 后侧左   -> 4  后侧左
    //   base 4 (270°) 后侧左 / 前侧左 -> 5  前侧左
    //   base 5 (330°) 前侧左 / 前方   -> 0  前方
    //
    // 即 base<=2 取 base、base>=3 取 base+1。
    // 镜像对 1<->5、2<->4、0<->0 都成立 ✓
    //
    // ★ 之前写反了（写成"更靠后"），结果正前方那条线上的格子被算成"前侧" ✗
    return base <= 2 ? base : (base + 1) % 6
}
function aspectFromDirection(direction, targetHeading) {
    if (!Number.isInteger(direction) || !Number.isInteger(targetHeading)) return null
    const relative = (direction - targetHeading + 6) % 6
    if (relative === 0) return "front"
    if (relative === 1 || relative === 5) return "front_side"
    if (relative === 2 || relative === 4) return "rear_side"
    return "rear"
}
function classifyRelativeAspect(observer, subject) {
    if (!observer || !subject || !observer.position || !subject.position) return null
    if (geometry.hexDistance(observer.position, subject.position) === 0) return null
    return aspectFromDirection(rayDirection(observer.position, subject.position), observer.heading)
}
function classifyGunAspect(game, attackerId, targetId) {
    const attacker = unit(game, attackerId), target = unit(game, targetId)
    if (!attacker || !target) return null
    const distance = geometry.hexDistance(attacker.position, target.position)
    let direction
    if (distance === 0) {
        const entryDirection = Number.isInteger(attacker.lastEntryDirection) ? attacker.lastEntryDirection : attacker.lastEntryHeading
        if (!Number.isInteger(entryDirection)) return null
        direction = geometry.oppositeHeading(entryDirection)
    } else direction = rayDirection(target.position, attacker.position)
    return aspectFromDirection(direction, target.heading)
}
function getGunAttackGeometry(game, attackerId, targetId) {
    const attacker = unit(game, attackerId), target = unit(game, targetId)
    if (!attacker || !target) return null
    const range = geometry.hexDistance(attacker.position, target.position)
    const altitudeDifference = Math.abs(attacker.altitude - target.altitude)
    let onForwardRay = range === 0
    if (range === 1 || range === 2) {
        let p = attacker.position
        for (let n = 0; n < range; n++) p = geometry.neighbor(p, attacker.heading)
        onForwardRay = p.q === target.position.q && p.r === target.position.r
    }
    return { range, altitudeDifference, onForwardRay, aspect: classifyGunAspect(game, attackerId, targetId) }
}
function validateGunAttack(game, attackerId, targetId) {
    const attacker = unit(game, attackerId), target = unit(game, targetId)
    if (!inPlay(attacker) || !inPlay(target)) return { valid: false, reason: "aircraft_not_in_play" }
    if (attacker.id === target.id || attacker.owner === target.owner) return { valid: false, reason: "not_enemy" }
    if (game.rhGuidance?.some(g => g.status === "guiding" && g.launcherId === attacker.id)) return { valid: false, reason: "guiding_rh" }
    if (!attacker.readyForAttack && !attacker.readyForGunAttack) return { valid: false, reason: "not_attack_window" }
    if (attacker.attackUsedThisTurn || attacker.gunUsedThisTurn) return { valid: false, reason: "gun_already_used" }
    const ammo = attacker.ammo ? attacker.ammo.gun : attacker.gunAmmo
    if (!Number.isInteger(ammo) || ammo < 1) return { valid: false, reason: "no_gun_ammo" }
    const g = getGunAttackGeometry(game, attackerId, targetId)
    if (!g || ![0, 1, 2].includes(g.range)) return { valid: false, reason: "range" }
    if (g.altitudeDifference > 1) return { valid: false, reason: "altitude" }
    if (!g.onForwardRay) return { valid: false, reason: "not_forward_ray" }
    if (!g.aspect || g.aspect === "front_side") return { valid: false, reason: "unsupported_aspect" }
    const threshold = combat.getGunThreshold(attacker.gunClass, g.aspect, g.range)
    if (!Number.isInteger(threshold)) return { valid: false, reason: "no_threshold" }
    return { valid: true, reason: null, geometry: g, threshold, gunClass: attacker.gunClass }
}
function getLegalGunTargets(game, attackerId) {
    return game.aircraft.filter(target => validateGunAttack(game, attackerId, target.id).valid).map(target => target.id)
}
function resolveGunDamage(threshold, roll, targetStatus) {
    const result = combat.resolveGunRoll(threshold, roll)
    if (result === "damaged" && targetStatus === "damaged") return "destroyed"
    return result
}
module.exports = { rayDirection, aspectFromDirection, classifyRelativeAspect, classifyGunAspect, getGunAttackGeometry,
    validateGunAttack, getLegalGunTargets, resolveGunDamage }
