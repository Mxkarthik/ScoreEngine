/**
 * SIMPLE UNDERSTANDING:
 * Checks whether basic cricket scoring calculations work correctly.
 * Helps identify scoring mistakes before the engine is used in matches.
 *
 * BUSINESS LOGIC:
 * Verifies runs, extras and legal delivery calculations.
 * Tests supported wickets and invalid scoring combinations.
 * Verifies over completion and batter strike rotation.
 * Checks batting and bowling statistics updates.
 *
 * SUMMARY:
 * Unit tests for independent cricket scoring rules.
 * Uses the built-in Node.js testing framework.
 * Runs without requiring Express or MongoDB connectivity.
 */

const test = require("node:test");
const assert = require("node:assert/strict");

const {
    calculateExtras
} = require("../../src/rules/t20/extras.rules");

const {
    validateDelivery,
    isLegalDelivery
} = require("../../src/rules/t20/delivery.rules");

const {
    calculateRuns
} = require("../../src/rules/t20/runs.rules");

const {
    validateWicket
} = require("../../src/rules/t20/wicket.rules");

const {
    calculateOvers,
    advanceOver
} = require("../../src/rules/t20/over.rules");

const {
    rotateStrike
} = require("../../src/rules/t20/strike.rules");

const {
    updateBattingStats,
    calculateStrikeRate
} = require("../../src/rules/t20/batting.rules");

const {
    updateBowlingStats,
    calculateEconomyRate
} = require("../../src/rules/t20/bowling.rules");


const createDelivery = (overrides = {}) => {

    return {
        strikerId: "A1",
        bowlerId: "B1",
        batRuns: 0,
        completedRuns: 0,
        boundary: 0,
        wicket: null,
        ...overrides,

        extras: calculateExtras(
            overrides.extras || {}
        )
    };
};


const innings = {
    strikerId: "A1",
    nonStrikerId: "A2"
};


const scenarios = [

    {
        name: "Dot ball",
        input: {},
        expected: [0, 0, 0, true]
    },

    {
        name: "Single",
        input: { batRuns: 1, completedRuns: 1 },
        expected: [1, 1, 1, true]
    },

    {
        name: "Double",
        input: { batRuns: 2, completedRuns: 2 },
        expected: [2, 2, 2, true]
    },

    {
        name: "Triple",
        input: { batRuns: 3, completedRuns: 3 },
        expected: [3, 3, 3, true]
    },

    {
        name: "Four",
        input: { batRuns: 4, boundary: 4 },
        expected: [4, 4, 4, true]
    },

    {
        name: "Six",
        input: { batRuns: 6, boundary: 6 },
        expected: [6, 6, 6, true]
    },

    {
        name: "Wide",
        input: { extras: { wide: 1 } },
        expected: [1, 0, 1, false]
    },

    {
        name: "No-ball",
        input: { extras: { noBall: 1 } },
        expected: [1, 0, 1, false]
    },

    {
        name: "Bye",
        input: {
            completedRuns: 2,
            extras: { bye: 2 }
        },
        expected: [2, 0, 0, true]
    },

    {
        name: "Leg-bye",
        input: {
            completedRuns: 1,
            extras: { legBye: 1 }
        },
        expected: [1, 0, 0, true]
    },

    {
        name: "No-ball with boundary",
        input: {
            batRuns: 4,
            boundary: 4,
            extras: { noBall: 1 }
        },
        expected: [5, 4, 5, false]
    },

    {
        name: "Wide with completed run",
        input: {
            completedRuns: 1,
            extras: { wide: 2 }
        },
        expected: [2, 0, 2, false]
    },

    {
        name: "No-ball with byes",
        input: {
            completedRuns: 2,
            extras: { noBall: 1, bye: 2 }
        },
        expected: [3, 0, 1, false]
    }

];


for (const scenario of scenarios) {

    test(scenario.name, () => {

        const delivery = createDelivery(
            scenario.input
        );

        assert.equal(
            validateDelivery(delivery),
            true
        );

        const result = calculateRuns(delivery);

        assert.deepEqual(
            [
                result.totalRuns,
                result.batterRuns,
                result.bowlerRuns,
                isLegalDelivery(delivery)
            ],
            scenario.expected
        );
    });
}


test("Reject incompatible extras", () => {

    assert.throws(() => {

        calculateExtras({
            wide: 1,
            noBall: 1
        });
    });
});


test("Reject negative runs", () => {

    const delivery = createDelivery({
        batRuns: -1
    });

    assert.throws(() => {
        validateDelivery(delivery);
    });
});


test("Reject bat runs with wide", () => {

    const delivery = createDelivery({
        batRuns: 4,
        boundary: 4,
        extras: { wide: 1 }
    });

    assert.throws(() => {
        validateDelivery(delivery);
    });
});


test("Calculate cricket over notation", () => {

    assert.equal(calculateOvers(17), "2.5");

    assert.equal(calculateOvers(18), "3.0");
});


test("Sixth legal ball completes over", () => {

    const result = advanceOver(5, true);

    assert.equal(result.legalBalls, 6);

    assert.equal(result.overs, "1.0");

    assert.equal(result.overCompleted, true);
});


test("Wide does not complete over", () => {

    const result = advanceOver(5, false);

    assert.equal(result.legalBalls, 5);

    assert.equal(result.overCompleted, false);
});


test("Single rotates strike", () => {

    const delivery = createDelivery({
        batRuns: 1,
        completedRuns: 1
    });

    const result = rotateStrike(
        innings,
        delivery,
        false
    );

    assert.equal(result.strikerId, "A2");
});


test("Single on last ball rotates strike twice", () => {

    const delivery = createDelivery({
        batRuns: 1,
        completedRuns: 1
    });

    const result = rotateStrike(
        innings,
        delivery,
        true
    );

    assert.equal(result.strikerId, "A1");
});


test("No-ball penalty does not rotate strike", () => {

    const delivery = createDelivery({
        extras: { noBall: 1 }
    });

    const result = rotateStrike(
        innings,
        delivery,
        false
    );

    assert.equal(result.strikerId, "A1");
});


test("No-ball with completed run rotates strike", () => {

    const delivery = createDelivery({
        batRuns: 1,
        completedRuns: 1,
        extras: { noBall: 1 }
    });

    const result = rotateStrike(
        innings,
        delivery,
        false
    );

    assert.equal(result.strikerId, "A2");
});


test("Bowled wicket is credited to bowler", () => {

    const delivery = createDelivery({
        wicket: {
            type: "BOWLED",
            playerId: "A1",
            nextBatterId: "A3"
        }
    });

    const result = validateWicket(
        delivery,
        innings
    );

    assert.equal(result.isWicket, true);

    assert.equal(result.bowlerWicket, true);
});


test("Run-out is not credited to bowler", () => {

    const delivery = createDelivery({
        wicket: {
            type: "RUN_OUT",
            playerId: "A2",
            survivorEnd: "STRIKER",
            nextBatterId: "A3"
        }
    });

    const result = validateWicket(
        delivery,
        innings
    );

    assert.equal(result.isWicket, true);

    assert.equal(result.bowlerWicket, false);
});


test("Reject bowled dismissal on no-ball", () => {

    const delivery = createDelivery({
        extras: { noBall: 1 },
        wicket: {
            type: "BOWLED",
            playerId: "A1"
        }
    });

    assert.throws(() => {
        validateWicket(delivery, innings);
    });
});


test("Stumping permitted on wide", () => {

    const delivery = createDelivery({
        extras: { wide: 1 },
        wicket: {
            type: "STUMPED",
            playerId: "A1",
            nextBatterId: "A3"
        }
    });

    const result = validateWicket(
        delivery,
        innings
    );

    assert.equal(result.bowlerWicket, true);
});


test("New batter replaces dismissed striker", () => {

    const delivery = createDelivery({
        wicket: {
            type: "CAUGHT",
            playerId: "A1",
            nextBatterId: "A3"
        }
    });

    const result = rotateStrike(
        innings,
        delivery,
        false
    );

    assert.equal(result.strikerId, "A3");

    assert.equal(result.nonStrikerId, "A2");
});


test("Update batter boundary statistics", () => {

    const delivery = createDelivery({
        batRuns: 4,
        boundary: 4
    });

    const wicket = validateWicket(
        delivery,
        innings
    );

    const result = updateBattingStats(
        [],
        delivery,
        wicket
    );

    assert.equal(result[0].runs, 4);

    assert.equal(result[0].ballsFaced, 1);

    assert.equal(result[0].fours, 1);
});


test("Wide does not increase balls faced", () => {

    const delivery = createDelivery({
        extras: { wide: 1 }
    });

    const result = updateBattingStats(
        [],
        delivery,
        validateWicket(delivery, innings)
    );

    assert.equal(result[0].ballsFaced, 0);
});


test("No-ball increases batter balls faced", () => {

    const delivery = createDelivery({
        extras: { noBall: 1 }
    });

    const result = updateBattingStats(
        [],
        delivery,
        validateWicket(delivery, innings)
    );

    assert.equal(result[0].ballsFaced, 1);
});


test("Byes not charged to bowler", () => {

    const delivery = createDelivery({
        completedRuns: 2,
        extras: { bye: 2 }
    });

    const result = updateBowlingStats(
        [],
        delivery,
        calculateRuns(delivery),
        validateWicket(delivery, innings),
        isLegalDelivery(delivery)
    );

    assert.equal(result[0].runsConceded, 0);

    assert.equal(result[0].legalBalls, 1);
});


test("Calculate batting strike rate", () => {

    assert.equal(calculateStrikeRate(40, 20), 200);

    assert.equal(calculateStrikeRate(0, 0), 0);
});


test("Calculate bowling economy rate", () => {

    assert.equal(calculateEconomyRate(20, 12), 10);

    assert.equal(calculateEconomyRate(0, 0), 0);
});

/**
 * TEST REPORT:
 *
 * Total Tests     : 68
 * Total Succeeded : 68
 * Total Failed    : 0
 *
 * INDIVIDUAL TEST RESULTS:
 * Unit Testing        : Total: 34 | Succeeded: 34 | Failed: 0
 * Integration Testing : Total: 0 | Succeeded: 0 | Failed: 0 | NOT RUN
 * Mutation Testing    : Total: 0 | Killed: 0 | Survived: 0 | NOT RUN
 * E2E Testing         : Total: 0 | Succeeded: 0 | Failed: 0 | NOT RUN
 * Regression Testing  : Total: 34 | Succeeded: 34 | Failed: 0
 *
 * Unique Test Cases : 34
 * Total Executions  : 68
 * Unit Duration     : 128.8224 ms
 * Regression Time   : 112.2232 ms
 * Pass Rate         : 100%
 *
 * Last Verified: 2026-12-09
 * Test Status: ALL EXECUTED TESTS PASSED
 */