"use strict"

const assert = require("assert")
const rules = require("../rules.js")

const scenario = rules.default_scenario
const blue = { role: "Blue", user_id: 1, name: "blue" }
const red = { role: "Red", user_id: 2, name: "red" }

assert.equal(rules.ready(scenario, "{}", [blue, red]), true)
assert.equal(rules.ready(scenario, { optionalRadarRules: true }, [red, blue]), true)
assert.equal(rules.ready(scenario, {}, [red]), false)
assert.equal(rules.ready(scenario, {}, [blue]), false)
assert.equal(rules.ready(scenario, {}, [blue, { ...blue, user_id: 3 }]), false)
assert.equal(rules.ready(scenario, {}, [red, { ...red, user_id: 3 }]), false)
assert.equal(rules.ready("not-a-scenario", {}, [blue, red]), false)
assert.equal(rules.ready(scenario, "not-json", [blue, red]), false)
assert.equal(rules.ready(scenario, [], [blue, red]), false)

const options = { optionalRadarRules: true }
const players = [blue, red]
const before = JSON.stringify({ options, players })
assert.equal(rules.ready("后卫行动", options, players), true)
assert.equal(JSON.stringify({ options, players }), before)

console.log("verify-rtt-ready: current RTT signature, roles, scenarios, options and purity passed")
