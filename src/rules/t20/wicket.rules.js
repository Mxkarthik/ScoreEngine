/**
 * SIMPLE UNDERSTANDING:
 * Handles situations where a batter is dismissed.
 * Ensures wickets are correctly recorded for the team and bowler.
 *
 * BUSINESS LOGIC:
 * Validates dismissal types and active batter identities.
 * Restricts dismissals permitted on wides and no-balls.
 * Distinguishes run-outs from bowler-credited wickets.
 * Validates supported run-out and dismissal scoring information.
 *
 * SUMMARY:
 * Independent wicket and dismissal rules module.
 * Returns validated wicket information for scoring.
 * Supports team wicket counts and individual player statistics.
 */

const {
    WICKET_TYPES
} = require("../../constants/cricket.constants");


const validateWicket = (delivery, innings) => {

    const { wicket, extras } = delivery;

    if (!wicket) {
        return {
            isWicket: false,
            bowlerWicket: false,
            playerId: null,
            dismissalType: null
        };
    }

    const { type, playerId } = wicket;

    if (!Object.values(WICKET_TYPES).includes(type)) {
        throw new RangeError("Unsupported wicket type");
    }

    const activeBatters = [
        innings.strikerId,
        innings.nonStrikerId
    ];

    if (!playerId || !activeBatters.includes(playerId)) {
        throw new RangeError(
            "Dismissed player is not an active batter"
        );
    }

    if (
        extras.noBall > 0 &&
        type !== WICKET_TYPES.RUN_OUT
    ) {
        throw new RangeError(
            "This dismissal is not permitted on a no-ball"
        );
    }

    const allowedWideWickets = [
        WICKET_TYPES.RUN_OUT,
        WICKET_TYPES.STUMPED,
        WICKET_TYPES.HIT_WICKET
    ];

    if (
        extras.wide > 0 &&
        !allowedWideWickets.includes(type)
    ) {
        throw new RangeError(
            "This dismissal is not permitted on a wide"
        );
    }

    if (type !== WICKET_TYPES.RUN_OUT) {

        if (playerId !== innings.strikerId) {
            throw new RangeError(
                "Only the striker can receive this dismissal"
            );
        }

        if (
            delivery.batRuns > 0 ||
            delivery.completedRuns > 0 ||
            delivery.boundary > 0 ||
            extras.bye > 0 ||
            extras.legBye > 0 ||
            extras.wide > 1
        ) {
            throw new RangeError(
                "Invalid scoring information for dismissal"
            );
        }

    } else {

        if (delivery.boundary > 0) {
            throw new RangeError(
                "Boundary and run-out cannot coexist in V1"
            );
        }

        const runningRuns =
            delivery.batRuns +
            extras.bye +
            extras.legBye +
            Math.max(0, extras.wide - 1);

        if (runningRuns !== delivery.completedRuns) {
            throw new RangeError(
                "Invalid completed runs for run-out"
            );
        }

        if (
            !["STRIKER", "NON_STRIKER"].includes(
                wicket.survivorEnd
            )
        ) {
            throw new RangeError(
                "Run-out requires the surviving batter's end"
            );
        }
    }

    return {
        isWicket: true,
        bowlerWicket: type !== WICKET_TYPES.RUN_OUT,
        playerId,
        dismissalType: type
    };
};


module.exports = {
    validateWicket
};

/**
 * TEST REPORT:
 *
 * Total Tests     : 8
 * Total Succeeded : 8
 * Total Failed    : 0
 *
 * INDIVIDUAL TEST RESULTS:
 * Unit Testing        : Total: 8 | Succeeded: 8 | Failed: 0
 * Integration Testing : Total: 0 | Succeeded: 0 | Failed: 0 | NOT RUN
 * Mutation Testing    : Total: 0 | Killed: 0 | Survived: 0 | NOT RUN
 * E2E Testing         : Total: 0 | Succeeded: 0 | Failed: 0 | NOT RUN
 * Regression Testing  : Total: 0 | Succeeded: 0 | Failed: 0 | NOT RUN
 *
 * Last Verified: 2026-12-09
 * Test Source: tests/unit/cricket.rules.test.js
 * Test Status: UNIT TESTS PASSED
 */