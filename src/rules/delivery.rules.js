/**
 * SIMPLE UNDERSTANDING:
 * Checks whether the submitted ball information is valid.
 * Determines whether the ball counts towards completing an over.
 *
 * BUSINESS LOGIC:
 * Validates bat runs, completed runs and boundary values.
 * Rejects incompatible combinations of bat runs and extras.
 * Checks consistency between completed runs and awarded runs.
 * Excludes wides and no-balls from the legal delivery count.
 *
 * SUMMARY:
 * Independent delivery validation module.
 * Enforces supported V1 delivery combinations.
 * Determines legal delivery status for scoring calculations.
 */

const validateDelivery = (delivery) => {

    const {
        batRuns,
        completedRuns,
        boundary,
        extras
    } = delivery;

    if (!Number.isSafeInteger(batRuns) || batRuns < 0) {
        throw new RangeError("Invalid bat runs");
    }

    if (
        !Number.isSafeInteger(completedRuns) ||
        completedRuns < 0
    ) {
        throw new RangeError("Invalid completed runs");
    }

    if (![0, 4, 6].includes(boundary)) {
        throw new RangeError("Invalid boundary value");
    }

    if (
        batRuns > 0 &&
        (extras.wide > 0 ||
         extras.bye > 0 ||
         extras.legBye > 0)
    ) {
        throw new RangeError(
            "Bat runs cannot be combined with wide, bye or leg-bye"
        );
    }

    if (boundary > 0) {

        if (batRuns !== boundary || completedRuns !== 0) {
            throw new RangeError(
                "Invalid boundary scoring information"
            );
        }
    } else {

        const runningRuns =
            batRuns +
            extras.bye +
            extras.legBye +
            Math.max(0, extras.wide - 1);

        const isExtrasBoundary =
            completedRuns === 0 &&
            batRuns === 0 &&
            runningRuns === 4;

        if (
            completedRuns !== runningRuns &&
            !isExtrasBoundary
        ) {
            throw new RangeError(
                "Completed runs do not match scoring information"
            );
        }
    }

    return true;
};


const isLegalDelivery = (delivery) => {

    return (
        delivery.extras.wide === 0 &&
        delivery.extras.noBall === 0
    );
};


module.exports = {
    validateDelivery,
    isLegalDelivery
};

/**
 * TEST REPORT:
 *
 * Total Tests     : 16
 * Total Succeeded : 16
 * Total Failed    : 0
 *
 * INDIVIDUAL TEST RESULTS:
 * Unit Testing        : Total: 16 | Succeeded: 16 | Failed: 0
 * Integration Testing : Total: 0 | Succeeded: 0 | Failed: 0 | NOT RUN
 * Mutation Testing    : Total: 0 | Killed: 0 | Survived: 0 | NOT RUN
 * E2E Testing         : Total: 0 | Succeeded: 0 | Failed: 0 | NOT RUN
 * Regression Testing  : Total: 0 | Succeeded: 0 | Failed: 0 | NOT RUN
 *
 * Last Verified: 2026-12-09
 * Test Source: tests/unit/cricket.rules.test.js
 * Test Status: UNIT TESTS PASSED
 */