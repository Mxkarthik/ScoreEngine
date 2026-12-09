/**
 * SIMPLE UNDERSTANDING:
 * Records each batter's individual performance during the match.
 * Tracks runs, balls faced, boundaries and dismissal status.
 *
 * BUSINESS LOGIC:
 * Initializes batting statistics for new players.
 * Updates striker runs, balls faced and boundaries.
 * Excludes wide deliveries from batter balls faced.
 * Marks the correct player as dismissed when a wicket occurs.
 *
 * SUMMARY:
 * Independent batting statistics module.
 * Maintains incremental player batting performance.
 * Returns updated statistics without modifying the original array.
 */

const createBattingStats = (playerId) => {

    return {
        playerId,
        runs: 0,
        ballsFaced: 0,
        fours: 0,
        sixes: 0,
        isOut: false,
        dismissalType: null
    };
};


const updateBattingStats = (
    battingStats,
    delivery,
    wicketResult
) => {

    const updatedStats = battingStats.map(
        (stats) => ({ ...stats })
    );

    let strikerStats = updatedStats.find(
        (stats) => stats.playerId === delivery.strikerId
    );

    if (!strikerStats) {

        strikerStats = createBattingStats(
            delivery.strikerId
        );

        updatedStats.push(strikerStats);
    }

    strikerStats.runs += delivery.batRuns;

    if (delivery.extras.wide === 0) {
        strikerStats.ballsFaced += 1;
    }

    if (delivery.boundary === 4) {
        strikerStats.fours += 1;
    }

    if (delivery.boundary === 6) {
        strikerStats.sixes += 1;
    }

    if (wicketResult.isWicket) {

        let dismissedStats = updatedStats.find(
            (stats) =>
                stats.playerId === wicketResult.playerId
        );

        if (!dismissedStats) {

            dismissedStats = createBattingStats(
                wicketResult.playerId
            );

            updatedStats.push(dismissedStats);
        }

        dismissedStats.isOut = true;

        dismissedStats.dismissalType =
            wicketResult.dismissalType;
    }

    return updatedStats;
};


const calculateStrikeRate = (runs, ballsFaced) => {

    if (ballsFaced === 0) {
        return 0;
    }

    return Number(
        ((runs / ballsFaced) * 100).toFixed(2)
    );
};


module.exports = {
    createBattingStats,
    updateBattingStats,
    calculateStrikeRate
};

/**
 * TEST REPORT:
 *
 * Total Tests     : 4
 * Total Succeeded : 4
 * Total Failed    : 0
 *
 * INDIVIDUAL TEST RESULTS:
 * Unit Testing        : Total: 4 | Succeeded: 4 | Failed: 0
 * Integration Testing : Total: 0 | Succeeded: 0 | Failed: 0 | NOT RUN
 * Mutation Testing    : Total: 0 | Killed: 0 | Survived: 0 | NOT RUN
 * E2E Testing         : Total: 0 | Succeeded: 0 | Failed: 0 | NOT RUN
 * Regression Testing  : Total: 0 | Succeeded: 0 | Failed: 0 | NOT RUN
 *
 * Last Verified: 2026-12-09
 * Test Source: tests/unit/cricket.rules.test.js
 * Test Status: UNIT TESTS PASSED
 */