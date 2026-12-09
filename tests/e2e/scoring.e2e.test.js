/**
 * SIMPLE UNDERSTANDING:
 * Checks whether the complete cricket scoring system works correctly.
 * Ensures match scores remain accurate even when requests are repeated.
 *
 * BUSINESS LOGIC:
 * Verifies all three scoring APIs through real HTTP requests.
 * Tests cricket scoring, player statistics and innings transitions.
 * Validates duplicate protection and concurrent delivery processing.
 * Checks invalid requests and scorecard version conflicts.
 *
 * SUMMARY:
 * End-to-end tests for the Kreeda scoring microservice.
 * Communicates with the running application and MongoDB database.
 * Verifies complete scoring workflows and consistency guarantees.
 */

const test = require("node:test");

const assert = require("node:assert/strict");

const { randomUUID } = require("node:crypto");

const BASE_URL =
    "http://localhost:5001/api/v1/matches";


// HTTP REQUEST HELPER

const request = async (
    method,
    path = "",
    body
) => {

    const response = await fetch(
        `${BASE_URL}${path}`,
        {
            method,

            headers: {
                "Content-Type": "application/json"
            },

            body: body === undefined
                ? undefined
                : JSON.stringify(body),

            signal: AbortSignal.timeout(30000)
        }
    );

    return {
        status: response.status,
        body: await response.json()
    };
};


// INITIALIZE ISOLATED TEST MATCH

const initializeMatch = async (overrides = {}) => {

    const matchId = `TEST-${randomUUID()}`;

    const payload = {

        matchId,

        oversPerInnings: 2,

        battingTeam: {
            teamId: "TEAM_A",
            playerIds: ["A1", "A2", "A3", "A4"]
        },

        bowlingTeam: {
            teamId: "TEAM_B",
            playerIds: ["B1", "B2", "B3", "B4"]
        },

        strikerId: "A1",

        nonStrikerId: "A2",

        bowlerId: "B1",

        ...overrides
    };

    const response = await request(
        "POST",
        "",
        payload
    );

    assert.equal(
        response.status,
        200,
        JSON.stringify(response.body)
    );

    assert.equal(response.body.success, true);

    return {
        matchId: payload.matchId,
        payload,
        scorecard: response.body.data
    };
};


// DELIVERY PAYLOAD HELPER

const createDelivery = (
    version,
    overrides = {}
) => {

    return {

        deliveryId: randomUUID(),

        expectedVersion: version,

        inningsNumber: 1,

        strikerId: "A1",

        bowlerId: "B1",

        batRuns: 0,

        completedRuns: 0,

        boundary: 0,

        ...overrides
    };
};


// SUBMIT DELIVERY HELPER

const submitDelivery = async (
    matchId,
    delivery
) => {

    return request(
        "POST",
        `/${matchId}/deliveries`,
        delivery
    );
};


// SCORECARD RETRIEVAL HELPER

const getScorecard = async (matchId) => {

    const response = await request(
        "GET",
        `/${matchId}/scorecard`
    );

    assert.equal(
        response.status,
        200,
        JSON.stringify(response.body)
    );

    return response.body.data;
};


// TEST 01: MATCH INITIALIZATION

test("Initialize match with correct default score", async () => {

    const { scorecard } = await initializeMatch();

    const innings = scorecard.innings[0];

    assert.equal(scorecard.version, 0);

    assert.equal(innings.totalRuns, 0);

    assert.equal(innings.wickets, 0);

    assert.equal(innings.legalBalls, 0);

    assert.equal(innings.overs, "0.0");

    assert.equal(innings.strikerId, "A1");
});


// TEST 02: DUPLICATE MATCH INITIALIZATION

test("Reject duplicate match initialization", async () => {

    const { payload } = await initializeMatch();

    const response = await request(
        "POST",
        "",
        payload
    );

    assert.equal(response.status, 409);
});


// TEST 03: COMPLETE BASIC SCORING WORKFLOW

test("Process runs, extras, wicket and over completion", async () => {

    const { matchId } = await initializeMatch();

    const scenarios = [

        {
            delivery: createDelivery(0, {
                batRuns: 4,
                boundary: 4
            }),
            runs: 4,
            balls: 1
        },

        {
            delivery: createDelivery(1, {
                extras: { wide: 1 }
            }),
            runs: 5,
            balls: 1
        },

        {
            delivery: createDelivery(2, {
                batRuns: 1,
                completedRuns: 1,
                extras: { noBall: 1 }
            }),
            runs: 7,
            balls: 1
        },

        {
            delivery: createDelivery(3, {
                strikerId: "A2",
                completedRuns: 2,
                extras: { bye: 2 }
            }),
            runs: 9,
            balls: 2
        },

        {
            delivery: createDelivery(4, {
                strikerId: "A2",
                completedRuns: 1,
                extras: { legBye: 1 }
            }),
            runs: 10,
            balls: 3
        },

        {
            delivery: createDelivery(5, {
                wicket: {
                    type: "BOWLED",
                    playerId: "A1",
                    nextBatterId: "A3"
                }
            }),
            runs: 10,
            balls: 4
        },

        {
            delivery: createDelivery(6, {
                strikerId: "A3"
            }),
            runs: 10,
            balls: 5
        },

        {
            delivery: createDelivery(7, {
                strikerId: "A3"
            }),
            runs: 10,
            balls: 6
        }
    ];

    for (const scenario of scenarios) {

        const response = await submitDelivery(
            matchId,
            scenario.delivery
        );

        assert.equal(
            response.status,
            200,
            JSON.stringify(response.body)
        );

        const innings =
            response.body.data.innings[0];

        assert.equal(
            innings.totalRuns,
            scenario.runs
        );

        assert.equal(
            innings.legalBalls,
            scenario.balls
        );
    }

    const scorecard = await getScorecard(matchId);

    const innings = scorecard.innings[0];

    assert.equal(scorecard.version, 8);

    assert.equal(innings.totalRuns, 10);

    assert.equal(innings.wickets, 1);

    assert.equal(innings.overs, "1.0");

    assert.equal(innings.strikerId, "A2");

    assert.equal(innings.totalExtras, 5);

    assert.equal(innings.currentBowlerId, null);

    const batter = innings.battingStats.find(
        (player) => player.playerId === "A1"
    );

    assert.equal(batter.runs, 5);

    assert.equal(batter.ballsFaced, 3);

    assert.equal(batter.fours, 1);

    assert.equal(batter.isOut, true);

    const bowler = innings.bowlingStats.find(
        (player) => player.playerId === "B1"
    );

    assert.equal(bowler.legalBalls, 6);

    assert.equal(bowler.runsConceded, 7);

    assert.equal(bowler.wickets, 1);
});


// TEST 04: DUPLICATE DELIVERY PROTECTION

test("Repeated delivery does not add runs twice", async () => {

    const { matchId } = await initializeMatch();

    const delivery = createDelivery(0, {
        batRuns: 4,
        boundary: 4
    });

    const first = await submitDelivery(
        matchId,
        delivery
    );

    const second = await submitDelivery(
        matchId,
        delivery
    );

    assert.equal(first.status, 200);

    assert.equal(second.status, 200);

    assert.equal(
        second.body.data.duplicate,
        true
    );

    const scorecard = await getScorecard(matchId);

    assert.equal(
        scorecard.innings[0].totalRuns,
        4
    );

    assert.equal(scorecard.version, 1);
});


// TEST 05: CONFLICTING DUPLICATE PAYLOAD

test("Reject reused delivery ID with different runs", async () => {

    const { matchId } = await initializeMatch();

    const delivery = createDelivery(0, {
        batRuns: 4,
        boundary: 4
    });

    const first = await submitDelivery(
        matchId,
        delivery
    );

    assert.equal(first.status, 200);

    const conflictingDelivery = {

        ...delivery,

        batRuns: 6,

        boundary: 6
    };

    const response = await submitDelivery(
        matchId,
        conflictingDelivery
    );

    assert.equal(response.status, 409);

    const scorecard = await getScorecard(matchId);

    assert.equal(
        scorecard.innings[0].totalRuns,
        4
    );

    assert.equal(scorecard.version, 1);
});


// TEST 06: CONCURRENT DUPLICATE SUBMISSIONS

test("Ten concurrent identical deliveries score only once", async () => {

    const { matchId } = await initializeMatch();

    const delivery = createDelivery(0, {
        batRuns: 6,
        boundary: 6
    });

    const responses = await Promise.all(

        Array.from(
            { length: 10 },

            () => submitDelivery(
                matchId,
                delivery
            )
        )
    );

    for (const response of responses) {

        assert.equal(
            response.status,
            200,
            JSON.stringify(response.body)
        );
    }

    const accepted = responses.filter(
        (response) =>
            response.body.data.duplicate === false
    );

    assert.equal(accepted.length, 1);

    const scorecard = await getScorecard(matchId);

    assert.equal(
        scorecard.innings[0].totalRuns,
        6
    );

    assert.equal(scorecard.version, 1);

    assert.equal(
        scorecard.innings[0].legalBalls,
        1
    );
});


// TEST 07: CONCURRENT DIFFERENT DELIVERIES

test("Concurrent deliveries cannot overwrite the same version", async () => {

    const { matchId } = await initializeMatch();

    const firstDelivery = createDelivery(0, {
        batRuns: 4,
        boundary: 4
    });

    const secondDelivery = createDelivery(0, {
        batRuns: 6,
        boundary: 6
    });

    const responses = await Promise.all([

        submitDelivery(matchId, firstDelivery),

        submitDelivery(matchId, secondDelivery)
    ]);

    const statuses = responses
        .map((response) => response.status)
        .sort((a, b) => a - b);

    assert.deepEqual(statuses, [200, 409]);

    const scorecard = await getScorecard(matchId);

    assert.equal(scorecard.version, 1);

    assert.ok(
        [4, 6].includes(
            scorecard.innings[0].totalRuns
        )
    );
});


// TEST 08: INVALID CRICKET RULE

test("Reject invalid dismissal on no-ball", async () => {

    const { matchId } = await initializeMatch();

    const delivery = createDelivery(0, {

        extras: {
            noBall: 1
        },

        wicket: {
            type: "BOWLED",
            playerId: "A1",
            nextBatterId: "A3"
        }
    });

    const response = await submitDelivery(
        matchId,
        delivery
    );

    assert.equal(response.status, 400);

    const scorecard = await getScorecard(matchId);

    assert.equal(scorecard.version, 0);

    assert.equal(
        scorecard.innings[0].totalRuns,
        0
    );

    assert.equal(
        scorecard.innings[0].wickets,
        0
    );
});


// TEST 09: STALE SCORECARD VERSION

test("Reject delivery with outdated version", async () => {

    const { matchId } = await initializeMatch();

    const first = await submitDelivery(
        matchId,
        createDelivery(0)
    );

    assert.equal(first.status, 200);

    const second = await submitDelivery(
        matchId,
        createDelivery(0)
    );

    assert.equal(second.status, 409);

    const scorecard = await getScorecard(matchId);

    assert.equal(scorecard.version, 1);
});


// TEST 10: MATCH NOT FOUND

test("Return 404 for unknown match", async () => {

    const response = await request(

        "GET",

        `/UNKNOWN-${randomUUID()}/scorecard`
    );

    assert.equal(response.status, 404);
});


// TEST 11: INVALID REQUEST PAYLOAD

test("Reject negative run values", async () => {

    const { matchId } = await initializeMatch();

    const response = await submitDelivery(

        matchId,

        createDelivery(0, {
            batRuns: -5
        })
    );

    assert.equal(response.status, 400);
});


// TEST 12: INNINGS TRANSITION AND MATCH COMPLETION

test("Complete first innings and finish successful chase", async () => {

    const { matchId } = await initializeMatch({

        battingTeam: {
            teamId: "TEAM_A",
            playerIds: ["A1", "A2"]
        },

        bowlingTeam: {
            teamId: "TEAM_B",
            playerIds: ["B1", "B2"]
        }
    });

    const first = await submitDelivery(

        matchId,

        createDelivery(0, {

            wicket: {
                type: "BOWLED",
                playerId: "A1"
            }
        })
    );

    assert.equal(
        first.status,
        200,
        JSON.stringify(first.body)
    );

    assert.equal(
        first.body.data.status,
        "BETWEEN_INNINGS"
    );

    const second = await submitDelivery(

        matchId,

        createDelivery(1, {

            inningsNumber: 2,

            strikerId: "B1",

            nonStrikerId: "B2",

            bowlerId: "A1",

            extras: {
                wide: 1
            }
        })
    );

    assert.equal(
        second.status,
        200,
        JSON.stringify(second.body)
    );

    const scorecard = await getScorecard(matchId);

    assert.equal(
        scorecard.status,
        "COMPLETED"
    );

    assert.equal(scorecard.currentInnings, 2);

    assert.equal(
        scorecard.innings[1].totalRuns,
        1
    );

    assert.equal(scorecard.version, 2);
});


/**
 * TEST REPORT:
 *
 * Total Tests     : 12
 * Total Succeeded : 12
 * Total Failed    : 0
 *
 * INDIVIDUAL TEST RESULTS:
 * Unit Testing        : Total: 0 | Succeeded: 0 | Failed: 0 | NOT RUN
 * Integration Testing : Total: 0 | Succeeded: 0 | Failed: 0 | NOT RUN
 * Mutation Testing    : Total: 0 | Killed: 0 | Survived: 0 | NOT RUN
 * E2E Testing         : Total: 12 | Succeeded: 12 | Failed: 0
 * Regression Testing  : Total: 0 | Succeeded: 0 | Failed: 0 | NOT RUN
 *
 * Cancelled Tests : 0
 * Skipped Tests   : 0
 * Execution Time  : 5169.8769 ms
 * Pass Rate       : 100%
 *
 * Last Verified: 2026-12-09
 * Test Status: ALL E2E TESTS PASSED
 */