/**
 * SIMPLE UNDERSTANDING:
 * Calculates how many runs are added to the match score.
 * Separates runs earned by the batter from runs conceded by the bowler.
 *
 * BUSINESS LOGIC:
 * Calculates total team runs using bat runs and extras.
 * Credits only bat runs to the striker.
 * Charges bat runs, wides and no-ball penalties to the bowler.
 * Excludes byes and leg-byes from bowler runs conceded.
 *
 * SUMMARY:
 * Independent cricket run calculation module.
 * Provides team, batter and bowler run totals.
 * Supports incremental score and player statistics updates.
 */

const { calculateTotalExtras } = require("./extras.rules");


const calculateRuns = (delivery) => {

    const {
        batRuns,
        extras
    } = delivery;

    const totalExtras = calculateTotalExtras(extras);

    const totalRuns = batRuns + totalExtras;

    const batterRuns = batRuns;

    const bowlerRuns =
        batRuns +
        extras.wide +
        extras.noBall;

    return {
        totalRuns,
        totalExtras,
        batterRuns,
        bowlerRuns
    };
};


module.exports = {
    calculateRuns
};

/**
 * TEST REPORT:
 *
 * Total Tests     : 14
 * Total Succeeded : 14
 * Total Failed    : 0
 *
 * INDIVIDUAL TEST RESULTS:
 * Unit Testing        : Total: 14 | Succeeded: 14 | Failed: 0
 * Integration Testing : Total: 0 | Succeeded: 0 | Failed: 0 | NOT RUN
 * Mutation Testing    : Total: 0 | Killed: 0 | Survived: 0 | NOT RUN
 * E2E Testing         : Total: 0 | Succeeded: 0 | Failed: 0 | NOT RUN
 * Regression Testing  : Total: 0 | Succeeded: 0 | Failed: 0 | NOT RUN
 *
 * Last Verified: 2026-12-09
 * Test Source: tests/unit/cricket.rules.test.js
 * Test Status: UNIT TESTS PASSED
 */