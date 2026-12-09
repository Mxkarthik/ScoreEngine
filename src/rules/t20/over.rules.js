/**
 * SIMPLE UNDERSTANDING:
 * Keeps track of how many valid balls have been bowled.
 * Automatically identifies when an over has been completed.
 *
 * BUSINESS LOGIC:
 * Represents over progress using integer legal delivery counts.
 * Converts legal balls into cricket over notation.
 * Increments ball counts only for legal deliveries.
 * Detects completion of an over using modulo arithmetic.
 *
 * SUMMARY:
 * Independent over and ball calculation module.
 * Provides accurate cricket over representation.
 * Supports over completion and strike rotation.
 */

const {
    BALLS_PER_OVER
} = require("../../constants/cricket.constants");


const calculateOvers = (
    legalBalls,
    ballsPerOver = BALLS_PER_OVER
) => {

    const completedOvers = Math.floor(
        legalBalls / ballsPerOver
    );

    const remainingBalls =
        legalBalls % ballsPerOver;

    return `${completedOvers}.${remainingBalls}`;
};


const advanceOver = (
    legalBalls,
    isLegal,
    ballsPerOver = BALLS_PER_OVER
) => {

    const updatedLegalBalls =
        legalBalls + (isLegal ? 1 : 0);

    const overCompleted =
        isLegal &&
        updatedLegalBalls % ballsPerOver === 0;

    return {
        legalBalls: updatedLegalBalls,

        overs: calculateOvers(
            updatedLegalBalls,
            ballsPerOver
        ),

        overCompleted
    };
};


module.exports = {
    calculateOvers,
    advanceOver
};

/**
 * TEST REPORT:
 *
 * Total Tests     : 3
 * Total Succeeded : 3
 * Total Failed    : 0
 *
 * INDIVIDUAL TEST RESULTS:
 * Unit Testing        : Total: 3 | Succeeded: 3 | Failed: 0
 * Integration Testing : Total: 0 | Succeeded: 0 | Failed: 0 | NOT RUN
 * Mutation Testing    : Total: 0 | Killed: 0 | Survived: 0 | NOT RUN
 * E2E Testing         : Total: 0 | Succeeded: 0 | Failed: 0 | NOT RUN
 * Regression Testing  : Total: 0 | Succeeded: 0 | Failed: 0 | NOT RUN
 *
 * Last Verified: 2026-12-09
 * Test Source: tests/unit/cricket.rules.test.js
 * Test Status: UNIT TESTS PASSED
 */