"use strict"

const COLUMNS = 29
const ROWS_PER_MAP = 18

// mapIndex is zero-based: 0 is the first paper map, 1 the second, and so on.
// Logical positions use flat-top axial coordinates { q, r }.
// Paper columns increase left-to-right (01 is the leftmost), so q = -column
// means q decreases as the column number grows. The r conversion incorporates
// the half-hex downward shift of odd-numbered paper columns.
//
// 2026-10-14 更正：这里原来写 "increase right-to-left"，与规则书
// 「地图A的左侧（格子 00XX 列）」矛盾 —— 书里 00 开头的是左边。

// 六个方向。0=北 1=东北 2=东南 3=南 4=西南 5=西北（顺时针）。
//
// ★ 这张表是 2026-10-15 按**屏幕方向**反推出来的，不是从坐标公式推的。
//
// 背景：渲染器把列 01 画在最左（依据是规则书「地图A的左侧（格子 00XX 列）」），
// 而 q = -column，所以屏幕向右 = q 变小。原来的表是按 q 变大 = 向右写的，
// 于是四个斜向全部左右颠倒 —— 玩家看到的症状是「向左转之后前进变成往右走」。
//
// 推法（work/f16_derive.js）：拿一个基准格，枚举六个逻辑邻居，
// 各自换算回纸面格号、算出像素坐标，看它在屏幕上到底在哪个方向，
// 再按「0=上正 / 1=右上 / 2=右下 / 3=下正 / 4=左下 / 5=左上」对号入座。
// 六个都验证过是距离 1 的真邻居。
//
// 垂直的 0/3 不受镜像影响，只有斜向错 —— 这也是之前一直没被发现的原因。
const DIRECTION_VECTORS = [
    { q: 0, r: -1 },    // 0 北   屏幕上正上方
    { q: -1, r: 0 },    // 1 东北 屏幕上右上
    { q: -1, r: 1 },    // 2 东南 屏幕上右下
    { q: 0, r: 1 },     // 3 南   屏幕上正下方
    { q: 1, r: 0 },     // 4 西南 屏幕上左下
    { q: 1, r: -1 }     // 5 西北 屏幕上左上
]

function requireInteger(value, name) {
    if (!Number.isInteger(value))
        throw new TypeError(name + " must be an integer")
}

function requireHeading(heading) {
    requireInteger(heading, "internal heading")
    if (heading < 0 || heading > 5)
        throw new RangeError("internal heading must be between 0 and 5")
}

function requirePosition(position) {
    if (!position || typeof position !== "object")
        throw new TypeError("position must be an axial coordinate object")
    requireInteger(position.q, "position.q")
    requireInteger(position.r, "position.r")
}

function parsePaperHex(code) {
    if (typeof code !== "string" || !/^\d{4}$/.test(code))
        throw new TypeError("paper hex must be a four-digit string")
    const column = Number(code.slice(0, 2))
    const row = Number(code.slice(2, 4))
    if (column < 1 || column > COLUMNS)
        throw new RangeError("paper hex column must be between 01 and 29")
    if (row < 1 || row > ROWS_PER_MAP)
        throw new RangeError("paper hex row must be between 01 and 18")
    return { code, column, row }
}

function formatPaperHex(column, row) {
    requireInteger(column, "paper column")
    requireInteger(row, "paper row")
    if (column < 1 || column > COLUMNS)
        throw new RangeError("paper column must be between 1 and 29")
    if (row < 1 || row > ROWS_PER_MAP)
        throw new RangeError("paper row must be between 1 and 18")
    return String(column).padStart(2, "0") + String(row).padStart(2, "0")
}

function paperHexToLogical(mapIndex, code) {
    requireInteger(mapIndex, "mapIndex")
    if (mapIndex < 0)
        throw new RangeError("mapIndex must be zero or greater")
    const { column, row } = parsePaperHex(code)
    const globalRow = mapIndex * ROWS_PER_MAP + row
    return {
        q: -column,
        r: globalRow - 1 + Math.ceil(column / 2)
    }
}

function logicalToPaperHex(position) {
    requirePosition(position)
    const column = -position.q
    if (column < 1 || column > COLUMNS)
        throw new RangeError("logical position is outside the numbered paper columns")
    const globalRow = position.r - Math.ceil(column / 2) + 1
    if (globalRow < 1)
        throw new RangeError("logical position is above the first numbered row")
    const mapIndex = Math.floor((globalRow - 1) / ROWS_PER_MAP)
    const row = (globalRow - 1) % ROWS_PER_MAP + 1
    return { mapIndex, code: formatPaperHex(column, row), column, row }
}

function neighbor(position, internalHeading) {
    requirePosition(position)
    requireHeading(internalHeading)
    const vector = DIRECTION_VECTORS[internalHeading]
    return { q: position.q + vector.q, r: position.r + vector.r }
}

function neighbors(position) {
    requirePosition(position)
    return DIRECTION_VECTORS.map((unused, heading) => neighbor(position, heading))
}

function hexDistance(a, b) {
    requirePosition(a)
    requirePosition(b)
    const dq = a.q - b.q
    const dr = a.r - b.r
    return (Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2
}

function turnLeft(heading) {
    requireHeading(heading)
    return (heading + 5) % 6
}

function turnRight(heading) {
    requireHeading(heading)
    return (heading + 1) % 6
}

function oppositeHeading(heading) {
    requireHeading(heading)
    return (heading + 3) % 6
}

function paperHeadingToInternal(heading) {
    requireInteger(heading, "paper heading")
    if (heading < 1 || heading > 6)
        throw new RangeError("paper heading must be between 1 and 6")
    return heading === 6 ? 0 : heading
}

function internalHeadingToPaper(heading) {
    requireHeading(heading)
    return heading === 0 ? 6 : heading
}

// 「在编号区里吗」—— 也就是"还在地图上吗"。
//
// ★ 关于实物图最外圈那半格：它只是**画出去表示"出去了"**，没有实际意义，
//   不是能站的格子。所以棋盘就是列 01~29（COLUMNS）、行 01~18（ROWS_PER_MAP），
//   **没有 00 列**。
//   剧本原文里的「格子 00XX 列」指的就是最外侧那一列（列 01）；
//   规则 3.1「进入地图边缘（半格）时即判定为走出地图了」= 从列 01 再往外一步就算出图。
//   （2026-10-16 用户确认，不要再照"00 列"去加一格）
function isInsideNumberedMap(position, mapCount) {
    requirePosition(position)
    requireInteger(mapCount, "mapCount")
    if (mapCount < 1)
        throw new RangeError("mapCount must be at least 1")
    const column = -position.q
    if (column < 1 || column > COLUMNS)
        return false
    const globalRow = position.r - Math.ceil(column / 2) + 1
    return globalRow >= 1 && globalRow <= mapCount * ROWS_PER_MAP
}

const api = {
    parsePaperHex,
    formatPaperHex,
    paperHexToLogical,
    logicalToPaperHex,
    neighbor,
    neighbors,
    hexDistance,
    turnLeft,
    turnRight,
    oppositeHeading,
    paperHeadingToInternal,
    internalHeadingToPaper,
    isInsideNumberedMap,
    // 方向表的**唯一真相来源**。界面层（方位示意图、航向罗盘）不要另抄一份 ——
    // 2026-10-15 就是抄了一份没跟着改，方位示意图整个镜像了 ✗
    DIRECTION_VECTORS
}

if (typeof module !== "undefined" && module.exports)
    module.exports = api
if (typeof globalThis !== "undefined")
    globalThis.F16MapGeometry = api
