"use strict"

const assert = require("assert")
const fs = require("fs")
const path = require("path")
const cards = require(path.join(__dirname, "..", "data", "aircraft-cards.js"))
const report = fs.readFileSync(path.join(__dirname, "..", "docs", "aircraft-data-review.md"), "utf8")

const rows = ["rapid_climb", "climb", "level", "dive", "rapid_dive"]
const columns = ["sharp_left", "left", "straight", "right", "sharp_right"]
const integerArray = value => Array.isArray(value) && value.every(Number.isInteger)

assert.strictEqual(cards.length, 27, "expected 27 aircraft cards")
assert.strictEqual(new Set(cards.map(card => card.id)).size, 27, "aircraft IDs must be unique")
assert.strictEqual(new Set(cards.map(card => card.cardNumber)).size, 27, "card numbers must be unique")
assert.deepStrictEqual(cards.map(card => card.cardNumber), Array.from({ length: 27 }, (_, i) => i + 1))

for (const card of cards) {
    assert.match(card.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    assert.ok(card.source && Number.isInteger(card.source.page) && card.source.page > 0)
    assert.ok(card.review && card.review.status === "needs_review")
    assert.ok(card.combat.gunClass === null || /^[A-G]$/.test(card.combat.gunClass))
    assert.ok(card.combat.gunCount === null || (Number.isInteger(card.combat.gunCount) && card.combat.gunCount >= 0))
    assert.ok(Number.isInteger(card.combat.radarLock) && card.combat.radarLock >= 0)

    for (const kind of ["hs", "rh"]) {
        const missile = card.combat.missiles[kind]
        assert.ok(missile === null || (Number.isInteger(missile.count) && missile.count >= 0))
        if (missile !== null)
            assert.ok(missile.category === null || typeof missile.category === "string")
    }

    assert.deepStrictEqual(Object.keys(card.flightTable), rows)
    for (const row of rows) {
        assert.deepStrictEqual(Object.keys(card.flightTable[row]), columns)
        for (const column of columns) {
            const cell = card.flightTable[row][column]
            assert.deepStrictEqual(Object.keys(cell), ["movement", "altitudeChange", "turns"])
            assert.ok(integerArray(cell.movement))
            assert.ok(integerArray(cell.altitudeChange))
            assert.ok(integerArray(cell.turns))
            assert.ok(cell.movement.length > 0, card.id + ": missing movement at " + row + "." + column)
            assert.ok(cell.altitudeChange.every(value => row === "rapid_climb" || row === "climb" || value <= 0), card.id + ": positive altitude loss value")
            assert.ok(cell.altitudeChange.every(value => row === "dive" || row === "rapid_dive" || row === "level" || value >= 0), card.id + ": negative climb value")
        }
    }

    assert.ok(report.includes("`" + card.id + "`"), "card missing from review report: " + card.id)
    for (const field of card.review.uncertainFields)
        assert.ok(report.includes("`" + field + "`"), "uncertain field missing from review report: " + card.id + ":" + field)
}

assert.doesNotThrow(() => JSON.stringify(cards))
console.log("aircraft data verification passed: 27 cards, 675 matrix cells")
