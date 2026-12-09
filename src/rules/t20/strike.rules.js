/**
 * SIMPLE UNDERSTANDING:
 * Determines which batter should face the next ball.
 * Updates batter positions after running, wickets and over completion.
 *
 * BUSINESS LOGIC:
 * Exchanges batter positions after odd completed runs.
 * Places replacement batters according to dismissal information.
 * Uses the confirmed surviving batter's end for run-outs.
 * Exchanges batter positions again when an over is completed.
 *
 * SUMMARY:
 * Independent cricket strike rotation module.
 * Calculates the next striker and non-striker identities.
 * Handles running, supported dismissals and over transitions.
 */

const {
    WICKET_TYPES
} = require("../../constants/cricket.constants");


const rotateStrike = (
    innings,
    delivery,
    overCompleted
) => {

    let strikerId = innings.strikerId;

    let nonStrikerId = innings.nonStrikerId;

    const { wicket, completedRuns } = delivery;

    if (wicket) {

        const nextBatterId =
            wicket.nextBatterId ?? null;

        if (wicket.type === WICKET_TYPES.RUN_OUT) {

            const survivingBatterId =
                wicket.playerId === strikerId
                    ? nonStrikerId
                    : strikerId;

            if (wicket.survivorEnd === "STRIKER") {

                strikerId = survivingBatterId;
                nonStrikerId = nextBatterId;

            } else {

                strikerId = nextBatterId;
                nonStrikerId = survivingBatterId;
            }

        } else {

            strikerId = nextBatterId;
        }

    } else if (completedRuns % 2 !== 0) {

        [strikerId, nonStrikerId] = [
            nonStrikerId,
            strikerId
        ];
    }

    if (overCompleted) {

        [strikerId, nonStrikerId] = [
            nonStrikerId,
            strikerId
        ];
    }

    return {
        strikerId,
        nonStrikerId
    };
};


module.exports = {
    rotateStrike
};

/**
 * TEST REPORT:
 *
 * Total Tests     : 5
 * Total Succeeded : 5
 * Total Failed    : 0
 *
 * INDIVIDUAL TEST RESULTS:
 * Unit Testing        : Total: 5 | Succeeded: 5 | Failed: 0
 * Integration Testing : Total: 0 | Succeeded: 0 | Failed: 0 | NOT RUN
 * Mutation Testing    : Total: 0 | Killed: 0 | Survived: 0 | NOT RUN
 * E2E Testing         : Total: 0 | Succeeded: 0 | Failed: 0 | NOT RUN
 * Regression Testing  : Total: 0 | Succeeded: 0 | Failed: 0 | NOT RUN
 *
 * Last Verified: 2026-12-09
 * Test Source: tests/unit/cricket.rules.test.js
 * Test Status: UNIT TESTS PASSED
 */