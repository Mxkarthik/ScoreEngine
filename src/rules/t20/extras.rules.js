/**
 * SIMPLE UNDERSTANDING:
 * Calculates additional runs awarded to the batting team.
 * Ensures wides, no-balls, byes and leg-byes are recorded correctly.
 *
 * BUSINESS LOGIC:
 * Normalizes missing extras to zero.
 * Validates that extra runs are non-negative integers.
 * Rejects incompatible combinations of extras.
 * Calculates the total extras awarded for a delivery.
 *
 * SUMMARY:
 * Independent cricket extras rules module.
 * Handles validation and normalization of supported extras.
 * Provides reusable extra-run calculations to the scoring service.
 */

const calculateExtras = (extras = {}) => {

    const normalizedExtras = {
        wide: extras.wide ?? 0,
        noBall: extras.noBall ?? 0,
        bye: extras.bye ?? 0,
        legBye: extras.legBye ?? 0
    };

    for (const [type, value] of Object.entries(normalizedExtras)) {

        if (!Number.isSafeInteger(value) || value < 0) {
            throw new RangeError(`Invalid ${type} extras`);
        }
    }

    const {
        wide,
        noBall,
        bye,
        legBye
    } = normalizedExtras;

    if (noBall > 1) {
        throw new RangeError(
            "No-ball penalty must be zero or one"
        );
    }

    if (wide > 0 && (noBall > 0 || bye > 0 || legBye > 0)) {
        throw new RangeError(
            "Wide cannot be combined with no-ball, bye or leg-bye"
        );
    }

    if (bye > 0 && legBye > 0) {
        throw new RangeError(
            "Bye and leg-bye cannot occur together"
        );
    }

    return normalizedExtras;
};


const calculateTotalExtras = (extras) => {

    return (
        extras.wide +
        extras.noBall +
        extras.bye +
        extras.legBye
    );
};


module.exports = {
    calculateExtras,
    calculateTotalExtras
};


/**
 * TEST REPORT:
 *
 * Total Tests     : 29
 * Total Succeeded : 29
 * Total Failed    : 0
 *
 * INDIVIDUAL TEST RESULTS:
 * Unit Testing        : Total: 29 | Succeeded: 29 | Failed: 0
 * Integration Testing : Total: 0 | Succeeded: 0 | Failed: 0 | NOT RUN
 * Mutation Testing    : Total: 0 | Killed: 0 | Survived: 0 | NOT RUN
 * E2E Testing         : Total: 0 | Succeeded: 0 | Failed: 0 | NOT RUN
 * Regression Testing  : Total: 0 | Succeeded: 0 | Failed: 0 | NOT RUN
 *
 * Last Verified: 2026-12-09
 * Test Source: tests/unit/cricket.rules.test.js
 * Test Status: UNIT TESTS PASSED
 */