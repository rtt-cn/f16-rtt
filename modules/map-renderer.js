"use strict"

const geometry = typeof require === "function"
    ? require("./map-geometry.js")
    : globalThis.F16MapGeometry

if (!geometry)
    throw new Error("F16MapGeometry must be loaded before map-renderer.js")

const RENDER_COLUMNS = 29
const RENDER_ROWS_PER_MAP = 18
const DEFAULT_HEX_SIZE = 24
const DEFAULT_PADDING = 32
const SVG_NS = "http://www.w3.org/2000/svg"

function requireMapIds(mapIds) {
    if (!Array.isArray(mapIds) || mapIds.length === 0)
        throw new TypeError("mapIds must be a non-empty array")
    if (new Set(mapIds).size !== mapIds.length || mapIds.some(id => typeof id !== "string" || !id))
        throw new RangeError("mapIds must contain unique non-empty strings")
}

function requirePositive(value, name) {
    if (!Number.isFinite(value) || value <= 0)
        throw new RangeError(name + " must be a positive finite number")
}

function polygonVertices(centerX, centerY, size) {
    requirePositive(size, "hex size")
    if (!Number.isFinite(centerX) || !Number.isFinite(centerY))
        throw new TypeError("hex center must contain finite coordinates")
    return Array.from({ length: 6 }, (_, index) => {
        const angle = index * Math.PI / 3
        return { x: centerX + size * Math.cos(angle), y: centerY + size * Math.sin(angle) }
    })
}

function paperHexToPixel(mapIndex, code, options = {}) {
    const size = options.hexSize ?? DEFAULT_HEX_SIZE
    const padding = options.padding ?? DEFAULT_PADDING
    requirePositive(size, "hex size")
    if (!Number.isFinite(padding) || padding < 0)
        throw new RangeError("padding must be a non-negative finite number")
    const paper = geometry.parsePaperHex(code)
    if (!Number.isInteger(mapIndex) || mapIndex < 0)
        throw new RangeError("mapIndex must be zero or greater")
    const hexHeight = Math.sqrt(3) * size
    const sheetHeight = RENDER_ROWS_PER_MAP * hexHeight
    return {
        // 纸面列号 01 在**最左**，29 在最右。
        //
        // 原来写的是 (RENDER_COLUMNS - paper.column)，把 01 画到了最右边 —— 地图是镜像的。
        // 定论依据：规则书里「地图A的**左侧**（格子 **00XX** 列）」，
        // 而剧本数据一致地把「左侧」映射到小列号
        // （剧本 18「离地图A左侧往右数 8 格列」-> 第 9 列）。
        // 两边只能对一个，渲染器是错的那个。
        x: padding + size + (paper.column - 1) * 1.5 * size,
        y: padding + mapIndex * sheetHeight + (paper.row - 0.5) * hexHeight +
            (paper.column % 2 === 1 ? hexHeight / 2 : 0)
    }
}

function buildMapModel(mapIds, options = {}) {
    requireMapIds(mapIds)
    const size = options.hexSize ?? DEFAULT_HEX_SIZE
    const padding = options.padding ?? DEFAULT_PADDING
    requirePositive(size, "hex size")
    if (!Number.isFinite(padding) || padding < 0)
        throw new RangeError("padding must be a non-negative finite number")
    const hexHeight = Math.sqrt(3) * size
    const boardWidth = 44 * size
    const sheetHeight = RENDER_ROWS_PER_MAP * hexHeight
    const hexes = []
    const sheets = []

    mapIds.forEach((mapId, mapIndex) => {
        const top = padding + mapIndex * sheetHeight
        sheets.push({ id: mapId, mapIndex, top, bottom: top + sheetHeight })
        for (let column = 1; column <= RENDER_COLUMNS; ++column) {
            for (let row = 1; row <= RENDER_ROWS_PER_MAP; ++row) {
                const code = geometry.formatPaperHex(column, row)
                const center = paperHexToPixel(mapIndex, code, { hexSize: size, padding })
                hexes.push({
                    mapId,
                    mapIndex,
                    code,
                    key: mapId + ":" + code,
                    svgId: "hex-" + mapId.replace(/[^A-Za-z0-9_-]/g, "-") + "-" + code,
                    column,
                    row,
                    logical: geometry.paperHexToLogical(mapIndex, code),
                    center,
                    vertices: polygonVertices(center.x, center.y, size),
                    parity: column % 2 === 1 ? "odd" : "even"
                })
            }
        }
    })

    return {
        mapIds: [...mapIds],
        hexSize: size,
        hexHeight,
        padding,
        boardWidth,
        sheetHeight,
        width: boardWidth + padding * 2,
        height: mapIds.length * sheetHeight + hexHeight / 2 + padding * 2,
        hexes,
        sheets,
        seams: sheets.slice(1).map(sheet => ({ y: sheet.top, above: mapIds[sheet.mapIndex - 1], below: sheet.id })),
        unnumberedHalfHexCount: mapIds.length * 2
    }
}

function pointsAttribute(vertices) {
    return vertices.map(point => point.x.toFixed(3) + "," + point.y.toFixed(3)).join(" ")
}

function svgElement(name, attributes = {}) {
    const element = document.createElementNS(SVG_NS, name)
    for (const [key, value] of Object.entries(attributes))
        element.setAttribute(key, String(value))
    return element
}

function renderMap(mapIds, target, options = {}) {
    if (typeof document === "undefined")
        throw new Error("renderMap requires a browser DOM")
    const container = typeof target === "string" ? document.querySelector(target) : target
    if (!container)
        throw new Error("map render target was not found")
    const model = buildMapModel(mapIds, options)
    const svg = svgElement("svg", {
        id: "hex_map",
        class: "hex-map",
        viewBox: `0 0 ${model.width} ${model.height}`,
        width: model.width,
        height: model.height,
        role: "img",
        "aria-label": `${mapIds.join("、")}地图六角格网`
    })

    const background = svgElement("rect", {
        class: "map-background", x: model.padding, y: model.padding,
        width: model.boardWidth, height: model.sheetHeight * mapIds.length
    })
    svg.appendChild(background)

    // 棋盘外的"半格"要剪掉，否则会画到边框外面去 ——
    // 之前每个 map-sheet 都在边框上摆了一个**完整**六边形，一半露在棋盘外，
    // 看起来就像地图边缘多出来一圈不属于棋盘的格子。
    const clipId = "f16-board-clip"
    const clip = svgElement("clipPath", { id: clipId })
    clip.appendChild(svgElement("rect", { x: model.padding, y: model.padding,
        width: model.boardWidth, height: model.sheetHeight * mapIds.length }))
    const defs = svgElement("defs", {})
    defs.appendChild(clip)
    svg.appendChild(defs)

    for (const sheet of model.sheets) {
        const group = svgElement("g", { class: "map-sheet", "data-map": sheet.id,
            "clip-path": "url(#" + clipId + ")" })
        const leftHalf = polygonVertices(model.padding, sheet.top + model.hexHeight / 2, model.hexSize)
        const rightHalf = polygonVertices(model.padding + model.boardWidth, sheet.top + model.hexHeight / 2, model.hexSize)
        group.appendChild(svgElement("polygon", { class: "hex unnumbered-half", points: pointsAttribute(leftHalf) }))
        group.appendChild(svgElement("polygon", { class: "hex unnumbered-half", points: pointsAttribute(rightHalf) }))
        svg.appendChild(group)
    }

    const grid = svgElement("g", { class: "numbered-grid" })
    for (const hex of model.hexes) {
        const group = svgElement("g", {
            class: "numbered-hex column-" + hex.parity,
            "data-map": hex.mapId,
            "data-hex": hex.code,
            "data-key": hex.key,
            id: hex.svgId
        })
        group.appendChild(svgElement("polygon", { class: "hex-shape", points: pointsAttribute(hex.vertices) }))
        const label = svgElement("text", { class: "hex-label", x: hex.center.x, y: hex.center.y })
        label.textContent = hex.code
        group.appendChild(label)
        grid.appendChild(group)
    }
    svg.appendChild(grid)

    // 地图上**不**标 A/B/C。
    // 三张图的格号是一样的（01-18 各自独立），但实物地图上并没有印"这是第几张图"，
    // 图号是玩家摆盘时自己认的。要靠图号区分的地方在**侧边栏的战报**里标，
    // 不用在地图上加标记 —— 加了反而挡格号。

    for (const seam of model.seams)
        svg.appendChild(svgElement("line", {
            class: "map-seam", x1: model.padding, x2: model.padding + model.boardWidth,
            y1: seam.y, y2: seam.y, "data-seam": seam.above + "-" + seam.below
        }))
    svg.appendChild(svgElement("rect", {
        class: "map-boundary", x: model.padding, y: model.padding,
        width: model.boardWidth, height: model.sheetHeight * mapIds.length
    }))
    container.replaceChildren(svg)
    return model
}

const rendererApi = { polygonVertices, paperHexToPixel, buildMapModel, renderMap }

if (typeof module !== "undefined" && module.exports)
    module.exports = rendererApi
if (typeof globalThis !== "undefined")
    globalThis.F16MapRenderer = rendererApi
