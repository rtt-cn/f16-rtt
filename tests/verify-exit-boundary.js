"use strict"
// 出图 / 地图边界的行为回归。
//
// 这一组钉的是用户报的那一批 bug（对照规则书 3.1 / 3.2 与各剧本条款）：
//   ① forbidden 剧本里，飞机骑在边界上机头朝外 -> 移动永远结束不了（硬卡死）
//   ② extend 剧本里从左右边飞出去 -> 飞机被静默删除，日志还写「原地不动」，
//      而且 exited=false，导致这条脱离既不给分也不触发胜利条件
//   ③ 从最后一张图的底部飞出去 -> 坐标算出根本不存在的「D 图」
//   ④ 剧本 9/8 的脱出得分漏判「轰炸武装状态」
//   ⑤ 剧本 6/7-2/11/17 的出图类胜利条件原来没实现
const assert = require("node:assert/strict")
const rules = require("../rules.js")
const geo = require("../modules/map-geometry.js")
const flight = require("../modules/flight-movement.js")
const { scenarios, getScenario } = require("../data/scenarios.js")

// ---------------------------------------------------------------- 工具
function deployAll(g) {
    let guard = 0
    while (/^deploy_/.test(g.phase) && guard++ < 300) {
        const a = rules.view(g, g.active).actions || {}
        const pick = a.deploy_altitude ? ["deploy_altitude", a.deploy_altitude[0]]
            : a.deploy_heading ? ["deploy_heading", a.deploy_heading[Math.floor(a.deploy_heading.length / 2)]]
            : a.deploy_hex ? ["deploy_hex", a.deploy_hex[0]] : null
        if (!pick) break
        rules.action(g, g.active, pick[0], pick[1])
    }
}
const can = v => Array.isArray(v) ? v.length > 0 : Number(v) > 0
const paperOf = p => { try { const q = geo.logicalToPaperHex(p); return "ABC"[q.mapIndex] + q.code } catch (e) { return "界外" } }

// 把 target 那一架摆到指定格/朝向，然后驱动整回合直到它的移动结束
function driveToExit(scenarioName, seed, code, heading, mapIndex = 0) {
    const g = rules.setup(seed, scenarioName, {})
    deployAll(g)
    const target = g.aircraft.find(u => u.owner === "Red") || g.aircraft[0]
    const id = target.id
    let placed = false
    const place = () => {
        if (placed) return
        placed = true
        target.position = geo.paperHexToLogical(mapIndex, code)
        target.heading = heading
        target.lastEntryDirection = heading
        target.lastEntryHeading = heading
    }
    let guard = 0
    while (guard++ < 800) {
        const acts = rules.view(g, g.active === "None" ? target.owner : g.active).actions || {}
        if (g.phase === "choose_flight_state") {
            if (g.currentAircraftId === id) place()
            const list = acts.flight_state || []
            if (!list.length) break
            rules.action(g, g.active, "flight_state", list.includes("level_straight") ? "level_straight" : list[0])
            continue
        }
        if (g.phase !== "move_aircraft") break
        const cur = g.currentAircraftId, plan = g.pendingFlightPlan
        const isTarget = cur === id
        if (isTarget && can(acts.finish_move) && !can(acts.move_forward)) { rules.action(g, g.active, "finish_move"); return { g, unit: g.aircraft.find(x => x.id === id) } }
        if (can(acts.move_forward) && (isTarget || plan.movementRemaining > 0)) {
            rules.action(g, g.active, "move_forward")
            const after = g.pendingFlightPlan
            if (isTarget && (!after || after.completed)) return { g, unit: g.aircraft.find(x => x.id === id) }
            continue
        }
        if (can(acts.finish_move)) { rules.action(g, g.active, "finish_move"); if (isTarget) return { g, unit: g.aircraft.find(x => x.id === id) }; continue }
        if (can(acts.rudder_roll_right)) { rules.action(g, g.active, "rudder_roll_right"); continue }
        if (can(acts.rudder_roll_left)) { rules.action(g, g.active, "rudder_roll_left"); continue }
        break
    }
    return { g, unit: g.aircraft.find(x => x.id === id) }
}

// ---------------------------------------------------------------- ① 硬卡死
{
    const { EDGE_BEHAVIOR } = require("../modules/boundary.js")
    const corner = geo.paperHexToLogical(0, "0101")
    const blocked = h => !geo.isInsideNumberedMap(geo.neighbor(corner, h), 1)
    const outward = [0, 1, 2, 3, 4, 5].find(h => blocked(h) && blocked((h + 5) % 6) && blocked((h + 1) % 6))
    assert(outward !== undefined, "A0101 该有一个三面朝外的航向")

    // 穷举：forbidden 下这类（格, 朝向）组合，必须都能原地结束
    const ROWS = 18, COLS = 29
    const { resolveBoundaryStep } = require("../modules/boundary.js")
    let stuckCount = 0
    for (let mi = 0; mi < 3; mi++)
        for (let c = 1; c <= COLS; c++)
            for (let r = 1; r <= ROWS; r++) {
                const code = String(c).padStart(2, "0") + String(r).padStart(2, "0")
                let pos; try { pos = geo.paperHexToLogical(mi, code) } catch (e) { continue }
                for (let h = 0; h < 6; h++) {
                    const blk = hh => !resolveBoundaryStep(pos, hh, "forbidden", { mapCount: 3 }).allowed
                    if (!(blk(h) && blk((h + 1) % 6) && blk((h + 5) % 6))) continue
                    stuckCount++
                    const prof = flight.getFlightProfile("f-86", "level_straight")
                    const plan = flight.createFlightPlan(
                        { aircraftId: 0, aircraftTypeId: "f-86", flightStateId: "level_straight", position: pos, altitude: 15, heading: h },
                        "level_straight",
                        { movementAllowance: Math.max(...prof.movementOptions), altitudeChange: prof.altitudeChangeOptions[0], turnAllowance: 0 }, {})
                    const ctx = { boundaryRule: "forbidden", mapCount: 3 }
                    assert(flight.isBoundaryStuck(plan, ctx), code + "/朝" + h + " 应判为边界卡死")
                    const acts = flight.getLegalFlightActions(plan, ctx)
                    assert.equal(acts.status, "active", code + "/朝" + h + " 不能是没有动作")
                    assert.deepEqual(acts.actions.map(a => a.type), ["finish"], code + "/朝" + h + " 只该给「原地结束」")
                    const ended = flight.applyFlightAction(plan, { type: "finish" }, ctx)
                    assert.equal(ended.completed, true)
                    assert.equal(ended.boundaryStuck, true)
                }
            }
    assert.equal(stuckCount, 33, "forbidden 下的卡死组合数应为 33，实得 " + stuckCount)

    // 引擎层：剧本 12（温州空战 1958，forbidden，单图）跑一整个回合，不能在移动上锁死
    const g = rules.setup(7, "温州空战 1958", {})
    deployAll(g)
    const target = g.aircraft.find(u => u.owner === "Red")
    let placed = false, guard = 0, endedInPlace = false
    while (guard++ < 800) {
        const acts = rules.view(g, g.active === "None" ? target.owner : g.active).actions || {}
        if (g.phase === "choose_flight_state") {
            if (g.currentAircraftId === target.id && !placed) {
                placed = true
                target.position = geo.paperHexToLogical(0, "0101")
                target.heading = 5; target.lastEntryDirection = 5; target.lastEntryHeading = 5
            }
            const list = acts.flight_state || []
            if (!list.length) break
            rules.action(g, g.active, "flight_state", list.includes("level_straight") ? "level_straight" : list[0])
            continue
        }
        if (g.phase !== "move_aircraft") break
        const isTarget = g.currentAircraftId === target.id
        if (isTarget && !can(acts.move_forward) && can(acts.finish_move)) {
            const before = JSON.stringify(g.pendingFlightPlan.position)
            rules.action(g, g.active, "finish_move")
            endedInPlace = before === JSON.stringify(target.position)
            break
        }
        if (can(acts.move_forward) && (isTarget || g.pendingFlightPlan.movementRemaining > 0)) { rules.action(g, g.active, "move_forward"); continue }
        if (can(acts.finish_move)) { rules.action(g, g.active, "finish_move"); continue }
        if (can(acts.rudder_roll_right)) { rules.action(g, g.active, "rudder_roll_right"); continue }
        if (can(acts.rudder_roll_left)) { rules.action(g, g.active, "rudder_roll_left"); continue }
        assert.fail("温州空战 1958 在移动阶段没有动作可用（又卡死了）")
    }
    assert(endedInPlace, "边界卡死时应当能原地结束这次移动")
}

// ---------------------------------------------------------------- ② extend 左右出图
{
    const started = rules.setup(7, "贝卡高原", {}).log.length
    const { g, unit } = driveToExit("贝卡高原", 7, "0105", 5)
    assert.equal(unit.exited, true, "extend 左右出图也必须标 exited —— 否则得分/胜利条件都读不到")
    assert.equal(unit.status, "exited")
    const moves = g.log.slice(started).filter(l => l.includes("[move]") && l.includes("#" + (unit.id + 1)))
    const mine = moves.join(" | ")
    assert(!mine.includes("原地不动"), "飞机飞出去了，日志不能写「原地不动」：" + mine)
    assert(mine.includes("飞出地图") || mine.includes("地图外"), "日志该说明它飞出去了：" + mine)

    // 引擎层：这个单位的脱离要能被 exitInfo 解析出边（左）
    const framework = require("../modules/scenario-framework.js")
    const info = framework.exitInfo(unit.exitEvent)
    assert(info, "exitEvent 必须能解析")
    assert.equal(info.edge, "left", "从列 01 往左飞，边应当是 left")
}

// ---------------------------------------------------------------- ③ 幽灵地图 D
{
    const { g, unit } = driveToExit("贝卡高原", 7, "1518", 3, 2)
    assert.equal(unit.exited, true, "从地图 C 底部飞出也是脱离")
    assert.equal(unit.status, "exited")
    const mine = g.log.filter(l => l.includes("[move]") && l.includes("#" + (unit.id + 1))).join(" | ")
    assert(!/D\d{4}/.test(mine), "棋盘只有 A/B/C 三张图，日志里不该出现 D 图：" + mine)
    assert(!/D\d{4}/.test(JSON.stringify(g)), "整个对局数据里都不该出现 D 图")
}

// ---------------------------------------------------------------- ④ 轰炸武装状态才计分
{
    const framework = require("../modules/scenario-framework.js")
    const cfg = getScenario("angola-civil-war")
    assert(cfg.exitScoring[0].bombing, "剧本 9 的脱出得分要带 bombing 标记")
    assert(cfg.victory.conditions[0].all[0].bombing, "剧本 9 的速胜条件也要带 bombing 标记")

    const g = rules.setup(4, "angola-civil-war", {})
    const mig = g.aircraft.find(u => u.owner === cfg.roles.player1 && u.aircraftTypeId === "mig-17")
    const from = geo.paperHexToLogical(0, "0105")
    const to = geo.neighbor(from, 5)
    mig.exited = true; mig.status = "exited"; mig.exitEvent = { from, to, heading: 5 }

    mig.damageState = "misbombed"; mig.bombsDropped = false
    let score = rules.calculateScenarioScore(g)
    const withBombs = score.scores.player1
    assert(withBombs >= 2, "带轰炸武装脱离地图 A 左侧，安哥拉方应得 2 分，实得 " + withBombs)

    mig.bombsDropped = true
    score = rules.calculateScenarioScore(g)
    assert.equal(score.scores.player1, withBombs - 2,
        "规则 771：宣告扔掉轰炸武装后，不能再从地图A左侧离开来得分")
}

// ---------------------------------------------------------------- ⑤ 补齐的出图类胜利条件
{
    assert(getScenario("ogaden-war").victory.conditions[0].all[0].type === "own_exited_none",
        "剧本 6 需要 own_exited_none（一架轰炸机都没脱离 -> 埃塞俄比亚胜）")
    assert(getScenario("iran-black-day").victory.conditions[0].all[0].edge === "right",
        "剧本 7-2：伊朗机从地图 C **右侧**脱离才算胜")
    assert(getScenario("kinmen-1967").exitScoring[0].edge === "right",
        "剧本 11：书里写的是「从地图 C ➡️ 方向」，得分只认右侧")
    assert(getScenario("kinmen-1967").endOfGameRolls, "剧本 11 需要末回合后的掷骰计分")
    const ep3 = getScenario("ep3-hainan-2001").victory.conditions.find(c => c.result === "draw")
    assert(ep3, "剧本 17：从地图 B 右侧脱离应当判定平局")
    assert.equal(getScenario("two-birds-one-stone").boundaryRules.default, "extend",
        "剧本 7-1 书里没有出图条款，按规则 3.2 走 extend")

    // 剧本 6 的反向条件真的能判
    const framework = require("../modules/scenario-framework.js")
    const cfg = getScenario("ogaden-war")
    const g = rules.setup(4, "ogaden-war", {})
    assert(framework.matchesCondition(g, cfg.victory.conditions[0].all[0]),
        "开局时索马里还没有轰炸机脱离，条件应当成立")
    // ★ 反向条件开局就成立，所以**中途绝不能判**：
    //   commitPlan 里飞机一飞出地图就会调一次 evaluateVictory，
    //   不区分的话任何一架飞机（哪怕是被击落方的 F-5）飞出去都会当场判埃塞俄比亚赢。
    assert.equal(cfg.victory.conditions[0].onlyAtEnd, true, "剧本 6 的反向条件必须只在结算那一刻判")
    const ethiopian = g.aircraft.find(u => u.owner === cfg.roles.player1)
    const eFrom = geo.paperHexToLogical(0, "0105")
    ethiopian.exited = true; ethiopian.status = "exited"
    ethiopian.exitEvent = { from: eFrom, to: geo.neighbor(eFrom, 5), heading: 5 }
    assert.equal(rules.evaluateScenarioVictory(g, { includeFallback: false }), null,
        "埃塞俄比亚自己的飞机飞出去，不该触发「索马里没脱离」这条")

    const somali = g.aircraft.find(u => u.owner === cfg.roles.player2 && u.aircraftTypeId === "mig-21")
    const from = geo.paperHexToLogical(1, "2905")
    somali.exited = true; somali.status = "exited"; somali.exitEvent = { from, to: geo.neighbor(from, 2), heading: 2 }
    assert(!framework.matchesCondition(g, cfg.victory.conditions[0].all[0]),
        "有一架从地图 B 右侧脱离之后，这条反向条件就不该再成立")
    // 但到了结算那一刻，条件依然成立（此时索马里已经有飞机脱离了，所以不成立）
    assert.equal(rules.evaluateScenarioVictory(g, { atEnd: true, includeFallback: false }), null)
}

console.log("verify-exit-boundary: 卡死出口 / extend 出图字段一致 / 幽灵图号 / 轰炸状态计分 / 出图胜利条件 全部通过")
