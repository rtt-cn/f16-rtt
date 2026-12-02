"use strict"

// 「离开地图」怎么处理 —— 创建页的剧本简报和局内的剧本弹窗共用这一份文字。
// 两处各写一遍必然会漂移，所以文案只在这里生成。
//
// 规则依据：
//   3.1「不能越过地图边界的剧本，进入地图边缘（半格）时即判定为走出地图了。」
//   3.2「飞机单位要飞出地图外那样导致地图不足时，可以使用未放置飞机的地图以作补充。」
//
// ★ 关于「半格」：画在棋盘最外圈的那半格只是**示意"出去了"**，不是能站的格子，
//   所以实现里棋盘就是列 01~29、行 01~18，没有 00 列。
//   剧本原文里的「格子 00XX 列」指的就是最外侧那一列（列 01）。
//   （2026-10-16 用户确认）

const BEHAVIOR_TEXT = Object.freeze({
    forbidden: "不能飞出地图。会飞出边界的那一步走不了，飞机会停在边缘格里。",
    // 「半格」只是示意，所以"走出地图"= 从最外沿那一列/行再往外一步
    exit: "可以飞出地图。飞出即脱离：从棋盘上取下，不再参与行动，也不能再回来。",
    extend: "可以飞出地图。先按规则 3.2 往下补地图（一副棋最多 3 张）；" +
        "左右两侧补不了图，补不出来时按脱离处理。"
})

const EDGE_TEXT = Object.freeze({ left: "左侧", right: "右侧", top: "上侧", bottom: "下侧" })

function behaviorOf(config) {
    const rule = config && config.boundaryRules && config.boundaryRules.default
    return BEHAVIOR_TEXT[rule] ? rule : null
}
function sideLabel(config, side) {
    const roles = (config && config.roles) || {}
    const sides = (config && config.sides) || {}
    const faction = (sides[side] && sides[side].faction) || side
    const role = roles[side]
    const zh = role === "Blue" ? "蓝方" : role === "Red" ? "红方" : ""
    return faction + (zh ? "（" + zh + "）" : "")
}
function mapText(config, mapIndex) {
    const maps = (config && config.maps) || []
    if (!Number.isInteger(mapIndex)) return "地图"
    const map = maps[mapIndex]
    const id = map && map.id ? map.id : String.fromCharCode(65 + mapIndex)
    return "地图 " + id + " 的"
}
function edgeText(edge) {
    return edge ? EDGE_TEXT[edge] || edge : "任意一边"
}
function resultText(config, result) {
    if (!result) return ""
    if (result === "draw") return "判为平局"
    return (config.sides && config.sides[result] && config.sides[result].faction
        ? config.sides[result].faction : result) + "获胜"
}
// 机型名。本模块不引机型卡数据（创建页的导出脚本和规则层各有各的加载方式），
// 所以由调用方传一个 id -> 显示名 的解析函数进来，没传就退回 id 本身。
function aircraftText(config, typeId, nameOf) {
    if (!typeId) return "任意机型"
    return typeof nameOf === "function" ? (nameOf(typeId) || typeId) : typeId
}

// 返回 { behavior, behaviorText, lines: [...] }，lines 是剧本专属的脱出条款
function buildEdgeBrief(config, options = {}) {
    if (!config) return null
    const nameOf = options.aircraftName
    const behavior = behaviorOf(config)
    const lines = []

    for (const rule of config.exitScoring || []) {
        const bits = []
        bits.push(sideLabel(config, rule.side) + " 的 " + aircraftText(config, rule.aircraftType, nameOf))
        bits.push("从 " + mapText(config, rule.mapIndex) + edgeText(rule.edge) + "脱出")
        const undamaged = Number.isFinite(rule.undamaged) ? rule.undamaged : 0
        const damaged = Number.isFinite(rule.damaged) ? rule.damaged : 0
        if (undamaged === damaged) bits.push("每架 " + undamaged + " 分")
        else bits.push("无伤 " + undamaged + " 分 / 有伤 " + damaged + " 分")
        let line = bits[0] + " " + bits.slice(1).join("，")
        if (rule.bombing) line += "（必须是轰炸武装状态，扔掉炸弹后不再计分）"
        lines.push(line)
    }

    // 条件里的 result 挂在**外层条目**上（{ result, message, all: [...] }），
    // 里面那层只有 type/side/count —— 所以要把 result 一起带下去。
    const walk = (conditions, result) => {
        for (const condition of conditions || []) {
            if (condition.all) { walk(condition.all, condition.result || result); continue }
            if (condition.type === "own_exited_at_least") {
                lines.push(sideLabel(config, condition.side) + " 有 " + (condition.count || 1) + " 架 " +
                    (condition.undamaged ? "无伤的 " : "") +
                    aircraftText(config, condition.aircraftType, nameOf) + " 从 " + mapText(config, condition.mapIndex) +
                    edgeText(condition.edge) + "脱出 → " + resultText(config, condition.result || result))
            } else if (condition.type === "own_exited_none") {
                lines.push("直到游戏结束，" + sideLabel(config, condition.side) + " 的 " +
                    aircraftText(config, condition.aircraftType, nameOf) + " 一架都没能从 " +
                    mapText(config, condition.mapIndex) + edgeText(condition.edge) + "脱出 → " +
                    resultText(config, condition.result || result))
            }
        }
    }
    for (const entry of (config.victory && config.victory.conditions) || []) {
        if (entry.onlyAtEnd === true) continue      // 结算那一刻才判的，不当作"离开地图"的即时后果
        walk([entry], entry.result)
    }
    // 被 own_exited_at_least 覆盖的计分条目就不重复写了
    const seen = new Set()
    const unique = lines.filter(line => {
        const key = line.replace(/[0-9]+/g, "#")
        if (seen.has(key)) return false
        seen.add(key)
        return true
    })
    return { behavior, behaviorText: behavior ? BEHAVIOR_TEXT[behavior] : "", lines: unique }
}

module.exports = { buildEdgeBrief, BEHAVIOR_TEXT, EDGE_TEXT }
