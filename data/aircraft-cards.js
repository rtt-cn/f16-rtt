"use strict";

// Aircraft-card transcription from 机型表.pdf. Data only; no game-flow logic.
(function (root, factory) {
    var cards = factory()
    if (typeof module !== "undefined" && module.exports)
        module.exports = cards
    else
        root.aircraft_cards = cards
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
    var rows = ["rapid_climb", "climb", "level", "dive", "rapid_dive"]
    var columns = ["sharp_left", "left", "straight", "right", "sharp_right"]

    function blankFlightTable() {
        var table = {}
        rows.forEach(function (row) {
            table[row] = {}
            columns.forEach(function (column) {
                table[row][column] = {
                    movement: [],
                    altitudeChange: [],
                    turns: []
                }
            })
        })
        return table
    }

    function matrixReviewFields() {
        var fields = []
        rows.forEach(function (row) {
            columns.forEach(function (column) {
                fields.push("flightTable." + row + "." + column)
            })
        })
        return fields
    }

    function missile(count) {
        return count === null ? null : { count: count, category: null }
    }

    function parseValues(token) {
        if (token === "-")
            return []
        if (token === "0")
            return [0]
        var sign = token.charAt(0) === "-" ? -1 : 1
        var digits = sign < 0 ? token.slice(1) : token
        return digits.split("").map(function (digit) { return sign * Number(digit) })
    }

    function parseMatrix(text) {
        return text.split("/").map(function (row) {
            return row.split(",").map(parseValues)
        })
    }

    var defaultTurns = parseMatrix("2,12,-,12,2/2,1,-,1,2/2,1,-,1,2/1,1,-,1,1/1,1,-,1,1")
    var turnProfiles = {
        "su-27": parseMatrix("2,12,-,12,2/2,12,-,12,2/2,12,-,12,2/12,1,-,1,12/1,1,-,1,1"),
        "ep-3c": parseMatrix("1,1,-,1,1/1,1,-,1,1/2,1,-,1,2/1,1,-,1,1/1,1,-,1,1"),
        "mig-29": parseMatrix("2,12,-,12,2/2,12,-,12,2/2,12,-,12,2/12,1,-,1,12/1,1,-,1,1")
    }

    // Page-by-page visual transcription. A slash separates rows and a comma
    // separates columns. Consecutive digits are discrete choices (e.g. 345),
    // '-' means the card shows no value, and negative digits are altitude loss.
    var flightProfiles = {
        "su-27": ["2,2,2,2,2/2,34,34,34,2/3,345,345,345,3/4,56,456,56,4/23,23,23,23,23", "2,23,34,23,2/1,12,12,12,1/0,0,0,0,0/-234,-123,-1234,-123,-234/-345,-345,-345,-345,-345"],
        "a-4": ["2,2,2,2,2/2,2,3,2,2/3,3,4,3,3/3,3,4,3,3/3,3,3,3,3", "2,2,2,2,2/-,1,1,1,-/0,0,0,0,0/-2,-12,-12,-12,-2/-3,-3,-3,-3,-3"],
        "mirage-5": ["2,2,2,2,2/2,34,34,34,2/3,34,5,34,3/4,5,6,5,4/3,3,3,3,3", "2,3,3,3,2/1,12,12,12,1/0,0,0,0,0/-23,-123,-123,-123,-23/-4,-4,-4,-4,-4"],
        "f-5": ["2,2,2,2,2/2,3,3,3,2/3,3,45,3,3/4,4,5,4,4/3,3,4,3,3", "2,2,2,2,2/-,1,1,1,-/0,0,0,0,0/-2,-12,-12,-12,-2/-3,-3,-3,-3,-3"],
        "harrier": ["2,2,2,2,2/2,23,23,23,2/23,34,34,34,23/3,4,45,4,3/23,3,4,3,23", "2,23,23,23,2/1,12,12,12,1/0,0,0,0,0/-2,-12,-12,-12,-2/-3,-3,-3,-3,-3"],
        "mig-23": ["2,2,2,2,2/2,34,34,34,2/3,345,45,345,3/4,45,456,45,4/3,3,3,3,3", "23,3,3,3,23/1,12,12,12,1/-2,0,0,0,-2/-234,-123,-123,-123,-234/-3,-4,-4,-4,-3"],
        "f-104": ["2,2,2,2,2/2,4,4,4,2/4,5,5,5,4/4,5,5,5,4/3,4,4,4,3", "2,34,34,34,2/-,12,12,12,-/-1,0,0,0,-1/-2,-12,-123,-12,-2/-34,-34,-34,-34,-34"],
        "mig-17": ["2,2,2,2,2/2,3,3,3,2/3,3,4,3,3/3,4,4,4,3/3,3,3,3,3", "1,1,2,1,1/-,1,1,1,-/0,0,0,0,0/-2,-12,-12,-12,-2/-3,-3,-23,-3,-3"],
        "mig-25": ["2,2,2,2,2/3,4,4,4,3/4,5,56,5,4/5,6,567,6,5/3,4,4,4,3", "2,34,34,34,2/1,12,12,12,1/-1,0,0,0,-1/-23,-234,-1234,-234,-23/-4,-5,-45,-5,-4"],
        "su-22": ["2,2,2,2,2/2,2,3,2,2/3,4,45,4,3/4,4,56,4,4/3,4,4,4,3", "1,2,2,2,1/-,1,1,1,-/-1,0,0,0,-1/-4,-1234,-1234,-1234,-4/-5,-5,-5,-5,-5"],
        "f-ck-1": ["2,2,2,2,2/2,34,34,34,2/3,345,45,345,3/4,45,456,45,4/3,23,23,23,3", "2,23,23,23,2/1,12,12,12,1/0,0,0,0,0/-123,-123,-123,-123,-123/-34,-345,-345,-345,-34"],
        "ep-3c": ["1,1,1,1,1/1,2,2,2,1/2,123,23,123,2/2,23,23,23,2/1,1,2,1,1", "12,2,2,2,12/1,1,1,1,1/0,0,0,0,0/-23,-12,-12,-12,-23/-3,-2,-3,-2,-3"],
        "j-8ii": ["2,2,2,2,2/2,34,34,34,2/3,34,45,34,3/4,5,6,5,4/3,3,4,3,3", "2,23,23,23,2/1,12,12,12,1/0,0,0,0,0/-23,-123,-123,-123,-23/-4,-4,-45,-4,-4"],
        "gnat": ["2,2,2,2,2/2,23,23,23,2/3,3,34,3,3/3,4,4,4,3/3,3,3,3,3", "1,2,2,2,1/-,1,12,1,-/0,0,0,0,0/-2,-12,-12,-12,-2/-3,-3,-23,-3,-3"],
        "mirage-f1": ["2,2,2,2,2/3,34,34,34,3/4,4,45,4,4/5,5,6,5,5/3,4,4,4,3", "2,3,3,3,2/1,12,12,12,1/0,0,0,0,0/-23,-123,-123,-123,-23/-4,-4,-5,-4,-4"],
        "mig-19": ["2,2,2,2,2/2,3,3,3,2/3,3,4,3,3/4,4,5,4,4/3,3,4,3,3", "1,2,2,2,1/-,1,1,1,-/-1,0,0,0,-1/-2,-12,-12,-12,-2/-3,-3,-3,-3,-3"],
        "mig-21": ["2,2,2,2,2/2,3,3,3,2/3,4,45,4,3/4,5,6,5,4/3,3,4,3,3", "2,2,2,2,2/-,1,1,1,-/-1,0,0,0,-1/-3,-123,-123,-123,-3/-4,-4,-4,-4,-4"],
        "mig-15": ["2,2,2,2,2/2,2,3,2,2/3,3,4,3,3/3,3,4,3,3/2,3,3,3,2", "1,1,2,1,1/-,1,1,1,-/0,0,0,0,0/-2,-12,-1,-12,-2/-3,-3,-23,-3,-3"],
        "f-16": ["2,2,2,2,2/2,34,34,34,2/3,345,45,345,3/4,45,456,45,4/23,23,23,23,23", "3,34,34,34,3/1,12,12,12,1/0,0,0,0,0/-123,-123,-123,-123,-123/-345,-345,-345,-345,-345"],
        "f-15": ["2,2,2,2,2/2,34,34,34,2/3,45,456,45,3/4,456,567,456,4/23,3,34,3,23", "2,3,34,3,2/1,12,12,12,1/0,0,0,0,0/-234,-1234,-1234,-1234,-234/-5,-45,-45,-45,-5"],
        "f-14": ["2,2,2,2,2/2,34,34,34,2/3,45,56,45,3/4,456,4567,456,4/3,3,3,3,3", "2,3,3,3,2/1,12,12,12,1/0,0,0,0,0/-234,-1234,-1234,-1234,-234/-5,-45,-45,-45,-5"],
        "f-4": ["2,2,2,2,2/3,4,4,4,3/4,5,5,5,4/5,6,67,6,5/3,4,4,4,3", "2,2,3,2,2/-,12,12,12,-/-1,0,0,0,-1/-234,-1234,-1234,-1234,-234/-5,-5,-5,-5,-5"],
        "f-105": ["2,2,2,2,2/3,4,4,4,3/4,5,5,5,4/5,5,5,5,5/3,4,4,4,3", "1,2,2,2,1/-,1,1,1,-/-1,0,0,0,-1/-3,-123,-123,-123,-3/-4,-4,-4,-4,-4"],
        "f-86": ["2,2,2,2,2/2,23,3,23,2/3,3,4,3,3/4,4,45,4,4/3,3,3,3,3", "1,2,2,2,1/-,1,1,1,-/0,0,0,0,0/-2,-12,-12,-12,-2/-3,-3,-3,-3,-3"],
        "kfir": ["2,2,2,2,2/3,4,4,4,3/4,5,5,5,4/5,6,6,6,5/3,4,4,4,3", "2,3,3,3,2/1,12,12,12,1/0,0,0,0,0/-234,-1234,-1234,-1234,-234/-5,-5,-5,-5,-5"],
        "j-7": ["2,2,2,2,2/2,3,3,3,2/3,4,45,4,3/4,5,6,5,4/3,3,4,3,3", "2,2,2,2,2/-,1,1,1,-/-1,0,0,0,-1/-3,-123,-123,-123,-3/-4,-4,-4,-4,-4"],
        "mig-29": ["2,2,2,2,2/2,34,34,34,2/3,345,45,345,3/4,456,456,456,4/23,23,23,23,23", "3,234,34,234,3/1,12,12,12,1/0,0,0,0,0/-123,-123,-123,-123,-123/-345,-345,-345,-345,-345"]
    }

    function buildFlightTable(id) {
        var movement = parseMatrix(flightProfiles[id][0])
        var altitude = parseMatrix(flightProfiles[id][1])
        var turns = turnProfiles[id] || defaultTurns
        var table = {}
        rows.forEach(function (row, rowIndex) {
            table[row] = {}
            columns.forEach(function (column, columnIndex) {
                table[row][column] = {
                    movement: movement[rowIndex][columnIndex],
                    altitudeChange: altitude[rowIndex][columnIndex],
                    turns: turns[rowIndex][columnIndex].slice()
                }
            })
        })
        return table
    }

    var sourceRows = [
        { page: 1, card: 19, id: "su-27", zh: "苏-27战斗机", en: "Su-27", nickname: "Flanker", radar: 8, gun: ["B", 1], hs: 4, rh: 4, weapons: ["30毫米GSh-301机炮", "4个机翼下挂点，可挂载AA-8、AA-9、AA-10、AA-11等空空导弹及空面武器"] },
        { page: 2, card: 17, id: "a-4", zh: "A-4攻击机", en: "A-4 Skyhawk", nickname: "Skyhawk", radar: 0, gun: ["D", 3], hs: 1, rh: null, weapons: ["20毫米Mk12机炮×2", "机身和翼下可挂常规炸弹、空对地导弹、火箭巢及副油箱"] },
        { page: 3, card: 16, id: "mirage-5", zh: "幻影战斗机", en: "Mirage 5", nickname: "Mirage", radar: 4, gun: ["G", 5], hs: 2, rh: 1, weapons: ["30毫米NR-30机炮×3", "翼下可挂炸弹或火箭弹吊舱"] },
        { page: 4, card: 15, id: "f-5", zh: "F-5战斗机", en: "F-5", nickname: "Tiger", radar: 6, gun: ["D", 5], hs: 4, rh: null, weapons: ["20毫米M39A2机炮×2", "翼下可挂常规炸弹、空空导弹及火箭吊舱"] },
        { page: 5, card: 14, id: "harrier", zh: "鹞式战斗机", en: "Harrier Jet", nickname: "Harrier", radar: 0, gun: ["G", 4], hs: 2, rh: null, weapons: ["30毫米阿登机炮×1", "可挂火箭炮、制导炸弹及AIM-9L等武器"] },
        { page: 6, card: 13, id: "mig-23", zh: "米格-23战斗机", en: "MiG-23", nickname: "Flogger", radar: 6, gun: ["B", 3], hs: 4, rh: 2, weapons: ["23毫米GSh-23L机炮×1", "机身和翼下可挂AA-7、AA-8、炸弹及火箭吊舱"] },
        { page: 7, card: 27, id: "f-104", zh: "F-104战斗机", en: "F-104", nickname: "Star Fighter", radar: 3, gun: ["A", 3], hs: 4, rh: null, weapons: ["M61火神20毫米六管机炮×1", "翼下挂点可挂AIM-9或AIM-7"] },
        { page: 8, card: 26, id: "mig-17", zh: "米格-17战斗机", en: "MiG-17", nickname: "Frescoes", radar: 0, gun: ["F", 4], hs: null, rh: null, weapons: ["机首装N-37机炮×1及NR-23机炮×2"] },
        { page: 9, card: 25, id: "mig-25", zh: "米格-25战斗机", en: "MiG-25", nickname: "Foxbat", radar: 7, gun: [null, null], hs: 2, rh: 2, weapons: ["可挂R-40T与R-40R空空导弹或FAB-500M-62炸弹"] },
        { page: 10, card: 24, id: "su-22", zh: "苏-22攻击机", en: "Su-22", nickname: "Fitter", radar: 3, gun: ["A", 4], hs: 2, rh: 2, weapons: ["30毫米HP-30机炮×2", "8个外挂点，可挂空空、空地导弹及炸弹"] },
        { page: 11, card: 23, id: "f-ck-1", zh: "经国号战斗机", en: "F-CK-1", nickname: "Indigenous Defense Fighter", radar: 6, gun: ["A", 2], hs: 4, rh: 2, weapons: ["20毫米M61A1火神炮", "8个挂点，可挂天剑一型、天剑二型、AGM-65及火箭吊舱"] },
        { page: 12, card: 22, id: "ep-3c", zh: "EP-3C电子侦察机", en: "EP-3C", nickname: "Aries", radar: 0, gun: [null, null], hs: null, rh: null, weapons: ["电子侦察、通信情报与监视任务设备"] },
        { page: 13, card: 21, id: "j-8ii", zh: "歼八Ⅱ战斗机", en: "J-8II", nickname: "Finback", radar: 4, gun: ["A", 2], hs: 4, rh: 2, weapons: ["23毫米双管航炮×1", "7个外挂架，可挂中距拦射、红外格斗、空地及反舰武器"] },
        { page: 14, card: 20, id: "gnat", zh: "蚊蚋轻型战斗机", en: "Folland Gnat", nickname: "Gnat", radar: 0, gun: ["G", 4], hs: null, rh: null, weapons: ["30毫米机炮×2", "可挂炸弹或火箭弹"] },
        { page: 15, card: 18, id: "mirage-f1", zh: "幻影F1战斗机", en: "Mirage F1", nickname: "Mirage F1", radar: 4, gun: ["G", 5], hs: 2, rh: 2, weapons: ["30毫米DEFA机炮×2", "可挂R550、S530F、飞鱼反舰导弹及炸弹"] },
        { page: 16, card: 12, id: "mig-19", zh: "米格-19战斗机", en: "MiG-19", nickname: "Farmer", radar: 3, gun: ["C", 2], hs: 2, rh: null, weapons: ["30毫米NR-30机炮×3", "翼下可挂炸弹或火箭吊舱"] },
        { page: 17, card: 11, id: "mig-21", zh: "米格-21战斗机", en: "MiG-21", nickname: "Fishbed", radar: 3, gun: ["B", 5], hs: 4, rh: null, weapons: ["23毫米GSh-23L机炮×1", "可挂AA-2、AA-8、炸弹及火箭吊舱"] },
        { page: 18, card: 10, id: "mig-15", zh: "米格-15战斗机", en: "MiG-15", nickname: "Faggot", radar: 0, gun: ["A", 4], hs: null, rh: null, weapons: ["37毫米机炮×1及23毫米机炮×2", "翼下可挂武器装备"] },
        { page: 19, card: 9, id: "f-16", zh: "F-16战斗机", en: "F-16", nickname: "Fighting Falcon", radar: 8, gun: ["A", 2], hs: 4, rh: 2, weapons: ["20毫米M61A1火神机炮×1", "可挂AIM-7、AIM-9、AIM-120及炸弹"] },
        { page: 20, card: 8, id: "f-15", zh: "F-15战斗机", en: "F-15", nickname: "Eagle", radar: 11, gun: ["A", 4], hs: 4, rh: 4, weapons: ["20毫米M61A1火神机炮×1", "可挂AIM-7与AIM-9"] },
        { page: 21, card: 7, id: "f-14", zh: "F-14战斗机", en: "F-14", nickname: "Tomcat", radar: 8, gun: ["A", 3], hs: 2, rh: 6, weapons: ["20毫米M61A1机炮×1", "可选挂载AIM-7、AIM-9、AIM-54、AIM-120及副油箱"] },
        { page: 22, card: 6, id: "f-4", zh: "F-4战斗机", en: "F-4 Phantom II", nickname: "Phantom II", radar: 7, gun: ["A", 3], hs: 4, rh: 4, weapons: ["20毫米M61A1火神机炮×1", "可挂AIM-7、AIM-9、炸弹及副油箱"] },
        { page: 23, card: 5, id: "f-105", zh: "F-105战斗轰炸机", en: "F-105", nickname: "Thunderchief", radar: 3, gun: ["A", 5], hs: 2, rh: null, weapons: ["20毫米M61机炮×1", "可挂常规炸弹、空对地/空对空/反雷达导弹、战术核弹及火箭吊舱"] },
        { page: 24, card: 4, id: "f-86", zh: "F-86战斗机", en: "F-86", nickname: "Sabre", radar: 0, gun: ["E", 10], hs: null, rh: null, weapons: ["12.7毫米机枪×6", "翼下可挂炸弹及副油箱"] },
        { page: 25, card: 3, id: "kfir", zh: "幼狮战斗机", en: "Kfir-C2/4", nickname: "Kfir", radar: 7, gun: ["G", 5], hs: 2, rh: null, weapons: ["30毫米DEFA机炮×2", "可挂蜻夫里AAM、空地导弹及炸弹"] },
        { page: 26, card: 2, id: "j-7", zh: "歼七战斗机", en: "J-7", nickname: "Fishbed", radar: 3, gun: ["B", 5], hs: 4, rh: null, weapons: ["HP30炮×1", "4个外挂点，可挂PL-7、PL-8、炸弹、火箭弹及其他武器"] },
        { page: 27, card: 1, id: "mig-29", zh: "米格-29战斗机", en: "MiG-29", nickname: "Fulcrum", radar: 8, gun: ["B", 3], hs: 4, rh: 2, weapons: ["30毫米GSh-301航炮×1", "7个外挂点，可挂R-73或R-27R1与R-73组合"] }
    ]

    return sourceRows.map(function (item) {
        return {
            id: item.id,
            cardNumber: item.card,
            names: { zh: item.zh, en: item.en, nickname: item.nickname },
            combat: {
                gunClass: item.gun[0],
                gunCount: item.gun[1],
                radarLock: item.radar,
                missiles: { hs: missile(item.hs), rh: missile(item.rh) },
                otherWeapons: item.weapons
            },
            flightTable: buildFlightTable(item.id),
            specialRules: [],
            source: { file: "机型表.pdf", page: item.page, cardNumberPrinted: "No." + String(item.card).padStart(3, "0") },
            review: {
                status: "needs_review",
                uncertainFields: matrixReviewFields(),
                notes: [
                    "本页已旋转至正常方向并分别检查机型、武器与飞行表区域。",
                    "25格飞行表已完成首轮视觉转录；所有格子仍保留待人工逐格复核标记。",
                    "HS/RH抽象类别未印在卡面，category保留为null。"
                ]
            }
        }
    }).sort(function (a, b) { return a.cardNumber - b.cardNumber })
})
