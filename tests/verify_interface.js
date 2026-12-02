"use strict"

const assert = require("assert")
const rules = require("../rules.js")

let passed = 0
function check(name, fn) {
    fn()
    passed += 1
    console.log("PASS", name)
}

check("roles", () => assert.deepStrictEqual(rules.roles, ["Blue", "Red"]))
check("scenarios", () => assert.ok(Array.isArray(rules.scenarios) && rules.scenarios.length > 0))
check("default scenario", () => assert.ok(rules.scenarios.includes(rules.default_scenario)))
check("required functions", () => {
    for (const name of ["setup", "action", "view"])
        assert.strictEqual(typeof rules[name], "function")
})
check("recommended functions", () => {
    assert.strictEqual(typeof rules.finish, "function")
    assert.strictEqual(typeof rules.query, "function")
})

const game = rules.setup(42, "Development Sandbox", { sample: true })
const game_fields = [
    "seed", "scenario", "options", "log", "undo", "rollback",
    "rollback_state", "state", "active", "result", "victory",
    "flags", "turn", "aircraft", "phase", "roles", "initiativeOrder",
    "stateSelectionQueue", "movementQueue", "currentAircraftId", "pendingFlightPlan"
]
check("setup fields", () => {
    for (const name of game_fields)
        assert.ok(Object.prototype.hasOwnProperty.call(game, name), name)
})
check("development state", () => {
    assert.strictEqual(game.state, "choose_flight_state")
    assert.strictEqual(game.active, "Blue")
    assert.strictEqual(game.aircraft.length, 2)
    assert.deepStrictEqual(game.initiativeOrder, [0, 1])
})

const before_view = JSON.stringify(game)
const first_view = rules.view(game, "Blue")
const between_views = JSON.stringify(game)
const second_view = rules.view(game, "Blue")
check("view fields", () => {
    for (const name of ["state", "active", "prompt", "log", "actions", "turn", "aircraft", "result", "victory"])
        assert.ok(Object.prototype.hasOwnProperty.call(first_view, name), name)
})
check("view is idempotent", () => {
    assert.strictEqual(before_view, between_views)
    assert.strictEqual(between_views, JSON.stringify(game))
    assert.deepStrictEqual(first_view, second_view)
})
check("active player receives authoritative actions", () => assert.ok(first_view.actions.flight_state.length))

check("non-active action is rejected", () => {
    const other_game = rules.setup(7, "Development Sandbox", {})
    const critical = JSON.stringify({
        state: other_game.state,
        active: other_game.active,
        turn: other_game.turn,
        aircraft: other_game.aircraft
    })
    assert.throws(() => rules.action(other_game, "Red", "forged_action", { forged: true }))
    assert.strictEqual(critical, JSON.stringify({
        state: other_game.state,
        active: other_game.active,
        turn: other_game.turn,
        aircraft: other_game.aircraft
    }))
})
check("unknown action is rejected", () => assert.throws(() => rules.action(game, "Blue", "unknown_action", null)))
check("observer sees public state", () => {
    const observer = rules.view(game, "Observer")
    assert.strictEqual(observer.aircraft.length, 2)
    assert.strictEqual(observer.actions, null)
})

console.log("verify_interface:", passed, "checks passed")
