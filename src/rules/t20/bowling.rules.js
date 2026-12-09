/**
 * SIMPLE UNDERSTANDING:
 * Records each bowler's individual performance during the match.
 * Tracks conceded runs, valid balls, wickets, wides and no-balls.
 *
 * BUSINESS LOGIC:
 * Initializes bowling statistics for new bowlers.
 * Updates legal delivery counts and conceded runs.
 * Credits only eligible dismissals as bowler wickets.
 * Calculates economy rate using actual legal delivery counts.
 *
 * SUMMARY:
 * Independent bowling statistics module.
 * Maintains incremental player bowling performance.
 * Returns updated statistics without modifying the original array.
 */

const {
    BALLS_PER_OVER
} = require("../../constants/cricket.constants");


const createBowlingStats = (playerId) => {

    return {
        playerId,
        legalBalls: 0,
        runsConceded: 0,
        wickets: 0,
        wides: 0,
        noBalls: 0
    };
};


const updateBowlingStats = (
    bowlingStats,
    delivery,
    runResult,
    wicketResult,
    isLegal
) => {

    const updatedStats = bowlingStats.map(
        (stats) => ({ ...stats })
    );

    let bowlerStats = updatedStats.find(
        (stats) => stats.playerId === delivery.bowlerId
    );

    if (!bowlerStats) {

        bowlerStats = createBowlingStats(
            delivery.bowlerId
        );

        updatedStats.push(bowlerStats);
    }

    if (isLegal) {
        bowlerStats.legalBalls += 1;
    }

    bowlerStats.runsConceded +=
        runResult.bowlerRuns;

    if (wicketResult.bowlerWicket) {
        bowlerStats.wickets += 1;
    }

    bowlerStats.wides += delivery.extras.wide;

    bowlerStats.noBalls += delivery.extras.noBall;

    return updatedStats;
};


const calculateEconomyRate = (
    runsConceded,
    legalBalls,
    ballsPerOver = BALLS_PER_OVER
) => {

    if (legalBalls === 0) {
        return 0;
    }

    return Number(
        (
            (runsConceded * ballsPerOver) /
            legalBalls
        ).toFixed(2)
    );
};


module.exports = {
    createBowlingStats,
    updateBowlingStats,
    calculateEconomyRate
};

/**
 * TEST REPORT:
 *
 * Total Tests     : 2
 * Total Succeeded : 2
 * Total Failed    : 0
 *
 * INDIVIDUAL TEST RESULTS:
 * Unit Testing        : Total: 2 | Succeeded: 2 | Failed: 0
 * Integration Testing : Total: 0 | Succeeded: 0 | Failed: 0 | NOT RUN
 * Mutation Testing    : Total: 0 | Killed: 0 | Survived: 0 | NOT RUN
 * E2E Testing         : Total: 0 | Succeeded: 0 | Failed: 0 | NOT RUN
 * Regression Testing  : Total: 0 | Succeeded: 0 | Failed: 0 | NOT RUN
 *
 * Last Verified: 2026-12-09
 * Test Source: tests/unit/cricket.rules.test.js
 * Test Status: UNIT TESTS PASSED
 */