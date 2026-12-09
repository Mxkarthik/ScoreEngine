/**
 * SIMPLE UNDERSTANDING:
 * Manages cricket matches and calculates updated scores after every delivery.
 * Ensures scores and player performances remain accurate without counting deliveries twice.
 *
 * BUSINESS LOGIC:
 * Initializes matches and validates teams, players and innings transitions.
 * Coordinates independent cricket rules to calculate updated scoring information.
 * Uses delivery identifiers, payload hashes and versions to prevent conflicting updates.
 * Persists delivery history and match state atomically using MongoDB transactions.
 *
 * SUMMARY:
 * Central business logic service for the cricket scoring engine.
 * Integrates reusable CRUD utilities, cricket rules and database models.
 * Provides match initialization, delivery processing and scorecard retrieval.
 */

const mongoose = require("mongoose");

const { createHash } = require("node:crypto");

const Match = require("../models/match.model");

const Delivery = require("../models/delivery.model");

const createCrudService = require("../utils/crud.service");

const {
    BALLS_PER_OVER,
    MATCH_STATUS,
    INNINGS_STATUS
} = require("../constants/cricket.constants");


// IMPORT CRICKET RULES

const {
    calculateExtras,
    calculateTotalExtras
} = require("../rules/t20/extras.rules");

const {
    validateDelivery,
    isLegalDelivery
} = require("../rules/t20/delivery.rules");

const {
    calculateRuns
} = require("../rules/t20/runs.rules");;

const {
    validateWicket
} = require("../rules/t20/wicket.rules");

const {
    calculateOvers,
    advanceOver
} = require("../rules/t20/over.rules");

const {
    rotateStrike
} = require("../rules/t20/strike.rules");

const {
    createBattingStats,
    updateBattingStats,
    calculateStrikeRate
} = require("../rules/t20/batting.rules");

const {
    createBowlingStats,
    updateBowlingStats,
    calculateEconomyRate
} = require("../rules/t20/bowling.rules");


// REUSABLE CRUD SERVICE

const matchCrudService = createCrudService(Match);


// ERROR CREATION

const createError = (
    message,
    statusCode = 400
) => {

    const error = new Error(message);

    error.statusCode = statusCode;

    return error;
};


// VALIDATE TEAM AND PLAYER INFORMATION

const validateTeams = (data) => {

    const {
        battingTeam,
        bowlingTeam,
        strikerId,
        nonStrikerId,
        bowlerId
    } = data;

    if (battingTeam.teamId === bowlingTeam.teamId) {

        throw createError(
            "Batting and bowling teams must be different"
        );
    }

    const allPlayers = [
        ...battingTeam.playerIds,
        ...bowlingTeam.playerIds
    ];

    if (
        new Set(allPlayers).size !==
        allPlayers.length
    ) {

        throw createError(
            "Duplicate player identifiers are not permitted"
        );
    }

    if (strikerId === nonStrikerId) {

        throw createError(
            "Striker and non-striker must be different"
        );
    }

    if (
        !battingTeam.playerIds.includes(strikerId) ||
        !battingTeam.playerIds.includes(nonStrikerId)
    ) {

        throw createError(
            "Opening batters must belong to the batting team"
        );
    }

    if (!bowlingTeam.playerIds.includes(bowlerId)) {

        throw createError(
            "Bowler must belong to the bowling team"
        );
    }
};


// INITIALIZE AN INNINGS

const createInnings = ({
    inningsNumber,
    battingTeamId,
    bowlingTeamId,
    strikerId,
    nonStrikerId,
    bowlerId
}) => {

    return {

        inningsNumber,

        battingTeamId,

        bowlingTeamId,

        totalRuns: 0,

        wickets: 0,

        legalBalls: 0,

        extras: {
            wide: 0,
            noBall: 0,
            bye: 0,
            legBye: 0
        },

        strikerId,

        nonStrikerId,

        currentBowlerId: bowlerId,

        battingStats: [
            createBattingStats(strikerId),
            createBattingStats(nonStrikerId)
        ],

        bowlingStats: [
            createBowlingStats(bowlerId)
        ],

        status: INNINGS_STATUS.IN_PROGRESS
    };
};


// FORMAT COMPLETE SCORECARD

const formatScorecard = (match) => {

    const state = typeof match.toObject === "function"
        ? match.toObject()
        : match;

    const {
        _id,
        innings,
        ...remainingState
    } = state;

    return {

        matchId: _id,

        ...remainingState,

        innings: innings.map((current) => ({

            ...current,

            overs: calculateOvers(
                current.legalBalls,
                state.ballsPerOver
            ),

            totalExtras: calculateTotalExtras(
                current.extras
            ),

            runRate: calculateEconomyRate(
                current.totalRuns,
                current.legalBalls,
                state.ballsPerOver
            ),

            battingStats: current.battingStats.map(
                (player) => ({

                    ...player,

                    strikeRate: calculateStrikeRate(
                        player.runs,
                        player.ballsFaced
                    )
                })
            ),

            bowlingStats: current.bowlingStats.map(
                (player) => ({

                    ...player,

                    overs: calculateOvers(
                        player.legalBalls,
                        state.ballsPerOver
                    ),

                    economy: calculateEconomyRate(
                        player.runsConceded,
                        player.legalBalls,
                        state.ballsPerOver
                    )
                })
            )
        }))
    };
};


// API 01: INITIALIZE MATCH

const initializeMatch = async (data) => {

    validateTeams(data);

    const initialInnings = createInnings({

        inningsNumber: 1,

        battingTeamId: data.battingTeam.teamId,

        bowlingTeamId: data.bowlingTeam.teamId,

        strikerId: data.strikerId,

        nonStrikerId: data.nonStrikerId,

        bowlerId: data.bowlerId
    });

    try {

        const match = await matchCrudService.create({

            _id: data.matchId,

            teams: [
                data.battingTeam,
                data.bowlingTeam
            ],

            oversPerInnings: data.oversPerInnings,

            ballsPerOver: BALLS_PER_OVER,

            currentInnings: 1,

            innings: [initialInnings],

            status: MATCH_STATUS.IN_PROGRESS,

            version: 0
        });

        return formatScorecard(match);

    } catch (error) {

        if (error.code === 11000) {

            throw createError(
                "Match already initialized",
                409
            );
        }

        throw createError(
            "Match initialization failed",
            500
        );
    }
};


// GENERATE DELIVERY PAYLOAD HASH

const generatePayloadHash = (delivery) => {

    return createHash("sha256")
        .update(JSON.stringify(delivery))
        .digest("hex");
};


// VALIDATE DUPLICATE DELIVERY

const validateDuplicate = (
    existingDelivery,
    payloadHash
) => {

    if (existingDelivery.payloadHash !== payloadHash) {

        throw createError(
            "Delivery ID already used with different information",
            409
        );
    }
};


// START SECOND INNINGS WHEN REQUIRED

const startSecondInnings = (
    match,
    delivery
) => {

    const firstInnings = match.innings[0];

    const battingTeam = match.teams.find(
        (team) =>
            team.teamId === firstInnings.bowlingTeamId
    );

    const bowlingTeam = match.teams.find(
        (team) =>
            team.teamId === firstInnings.battingTeamId
    );

    if (delivery.inningsNumber !== 2) {

        throw createError(
            "First innings is completed; second innings must begin",
            409
        );
    }

    if (!delivery.nonStrikerId) {

        throw createError(
            "Second innings requires both opening batters"
        );
    }

    validateTeams({

        battingTeam,

        bowlingTeam,

        strikerId: delivery.strikerId,

        nonStrikerId: delivery.nonStrikerId,

        bowlerId: delivery.bowlerId
    });

    match.innings.push(

        createInnings({

            inningsNumber: 2,

            battingTeamId: battingTeam.teamId,

            bowlingTeamId: bowlingTeam.teamId,

            strikerId: delivery.strikerId,

            nonStrikerId: delivery.nonStrikerId,

            bowlerId: delivery.bowlerId
        })
    );

    match.currentInnings = 2;

    match.status = MATCH_STATUS.IN_PROGRESS;
};


// VALIDATE ACTIVE PLAYERS

const validateActivePlayers = (
    match,
    innings,
    delivery
) => {

    const bowlingTeam = match.teams.find(
        (team) =>
            team.teamId === innings.bowlingTeamId
    );

    if (
        !innings.strikerId ||
        !innings.nonStrikerId
    ) {

        throw createError(
            "Active batters are not available",
            409
        );
    }

    if (delivery.strikerId !== innings.strikerId) {

        throw createError(
            "Incorrect striker for current delivery",
            409
        );
    }

    if (
        delivery.nonStrikerId &&
        delivery.nonStrikerId !== innings.nonStrikerId
    ) {

        throw createError(
            "Incorrect non-striker for current delivery",
            409
        );
    }

    if (
        !bowlingTeam.playerIds.includes(
            delivery.bowlerId
        )
    ) {

        throw createError(
            "Bowler does not belong to bowling team"
        );
    }

    if (
        innings.currentBowlerId &&
        innings.currentBowlerId !== delivery.bowlerId
    ) {

        throw createError(
            "Bowler cannot change during an active over",
            409
        );
    }

    innings.currentBowlerId = delivery.bowlerId;
};


// VALIDATE REPLACEMENT BATTER

const validateNextBatter = (
    match,
    innings,
    delivery
) => {

    const battingTeam = match.teams.find(
        (team) =>
            team.teamId === innings.battingTeamId
    );

    const nextBatterId =
        delivery.wicket.nextBatterId;

    if (!nextBatterId) {

        throw createError(
            "Replacement batter is required"
        );
    }

    if (
        !battingTeam.playerIds.includes(
            nextBatterId
        )
    ) {

        throw createError(
            "Replacement batter must belong to batting team"
        );
    }

    if (
        [
            innings.strikerId,
            innings.nonStrikerId
        ].includes(nextBatterId)
    ) {

        throw createError(
            "Replacement batter is already active"
        );
    }

    const alreadyDismissed =
        innings.battingStats.some(
            (player) =>
                player.playerId === nextBatterId &&
                player.isOut
        );

    if (alreadyDismissed) {

        throw createError(
            "Dismissed batter cannot return"
        );
    }
};


// CHECK INNINGS COMPLETION

const isInningsCompleted = (
    match,
    innings
) => {

    const battingTeam = match.teams.find(
        (team) =>
            team.teamId === innings.battingTeamId
    );

    const maximumWickets =
        battingTeam.playerIds.length - 1;

    const maximumBalls =
        match.oversPerInnings *
        match.ballsPerOver;

    const allOut =
        innings.wickets >= maximumWickets;

    const oversCompleted =
        innings.legalBalls >= maximumBalls;

    const targetReached =
        innings.inningsNumber === 2 &&
        innings.totalRuns >
        match.innings[0].totalRuns;

    return (
        allOut ||
        oversCompleted ||
        targetReached
    );
};


// APPLY ALL CRICKET RULES

const applyDelivery = (
    match,
    innings,
    delivery
) => {

    const extras = calculateExtras(
        delivery.extras
    );

    const normalizedDelivery = {
        ...delivery,
        extras
    };

    validateDelivery(normalizedDelivery);

    const legalDelivery = isLegalDelivery(
        normalizedDelivery
    );

    const runResult = calculateRuns(
        normalizedDelivery
    );

    const wicketResult = validateWicket(
        normalizedDelivery,
        innings
    );

    const overResult = advanceOver(

        innings.legalBalls,

        legalDelivery,

        match.ballsPerOver
    );


    // UPDATE TEAM SCORE

    innings.totalRuns += runResult.totalRuns;

    if (wicketResult.isWicket) {

        innings.wickets += 1;
    }

    innings.legalBalls =
        overResult.legalBalls;


    // UPDATE EXTRAS

    for (const type of Object.keys(extras)) {

        innings.extras[type] += extras[type];
    }


    // UPDATE PLAYER STATISTICS

    innings.battingStats = updateBattingStats(

        innings.battingStats,

        normalizedDelivery,

        wicketResult
    );

    innings.bowlingStats = updateBowlingStats(

        innings.bowlingStats,

        normalizedDelivery,

        runResult,

        wicketResult,

        legalDelivery
    );


    // HANDLE INNINGS COMPLETION

    const inningsCompleted =
        isInningsCompleted(match, innings);

    if (inningsCompleted) {

        innings.status =
            INNINGS_STATUS.COMPLETED;

        innings.strikerId = null;

        innings.nonStrikerId = null;

        innings.currentBowlerId = null;

        match.status =
            innings.inningsNumber === 1
                ? MATCH_STATUS.BETWEEN_INNINGS
                : MATCH_STATUS.COMPLETED;

    } else {

        if (wicketResult.isWicket) {

            validateNextBatter(
                match,
                innings,
                normalizedDelivery
            );
        }


        // ROTATE STRIKE

        const strikeResult = rotateStrike(

            innings,

            normalizedDelivery,

            overResult.overCompleted
        );

        innings.strikerId =
            strikeResult.strikerId;

        innings.nonStrikerId =
            strikeResult.nonStrikerId;


        // INITIALIZE REPLACEMENT BATTER STATS

        if (wicketResult.isWicket) {

            const nextBatterId =
                normalizedDelivery.wicket.nextBatterId;

            const exists = innings.battingStats.some(
                (player) =>
                    player.playerId === nextBatterId
            );

            if (!exists) {

                innings.battingStats.push(
                    createBattingStats(nextBatterId)
                );
            }
        }


        // ALLOW NEW BOWLER AFTER OVER COMPLETION

        if (overResult.overCompleted) {

            innings.currentBowlerId = null;
        }
    }

    return {

        totalRuns: runResult.totalRuns,

        isLegalDelivery: legalDelivery,

        isWicket: wicketResult.isWicket,

        bowlerWicket: wicketResult.bowlerWicket
    };
};


// API 02: SUBMIT DELIVERY

const submitDelivery = async (
    matchId,
    delivery
) => {

    const payloadHash = generatePayloadHash(
        delivery
    );

    const session = await mongoose.startSession();

    try {

        return await session.withTransaction(

            async () => {


                // CHECK EXISTING DELIVERY FIRST

                const existingDelivery =
                    await Delivery.findOne({

                        matchId,

                        deliveryId: delivery.deliveryId

                    }).session(session).lean();

                if (existingDelivery) {

                    validateDuplicate(
                        existingDelivery,
                        payloadHash
                    );

                    const currentMatch =
                        await Match.findById(matchId)
                            .session(session)
                            .lean();

                    if (!currentMatch) {

                        throw createError(
                            "Match state not found",
                            500
                        );
                    }

                    return {

                        ...formatScorecard(currentMatch),

                        duplicate: true
                    };
                }


                // FETCH CURRENT MATCH STATE

                const match = await Match.findById(
                    matchId
                ).session(session).lean();

                if (!match) {

                    throw createError(
                        "Match not found",
                        404
                    );
                }


                // VERIFY EXPECTED VERSION

                if (
                    match.version !==
                    delivery.expectedVersion
                ) {

                    throw createError(
                        "Scorecard version conflict; retrieve the latest state",
                        409
                    );
                }

                if (
                    match.status ===
                    MATCH_STATUS.COMPLETED
                ) {

                    throw createError(
                        "Match is already completed",
                        409
                    );
                }


                // HANDLE INNINGS TRANSITION

                if (
                    match.status ===
                    MATCH_STATUS.BETWEEN_INNINGS
                ) {

                    startSecondInnings(
                        match,
                        delivery
                    );
                }

                if (
                    delivery.inningsNumber !==
                    match.currentInnings
                ) {

                    throw createError(
                        "Incorrect innings number",
                        409
                    );
                }

                const innings = match.innings.find(

                    (current) =>
                        current.inningsNumber ===
                        match.currentInnings
                );

                if (
                    !innings ||
                    innings.status !==
                    INNINGS_STATUS.IN_PROGRESS
                ) {

                    throw createError(
                        "Innings is not active",
                        409
                    );
                }

                validateActivePlayers(
                    match,
                    innings,
                    delivery
                );


                // EXECUTE CRICKET RULES

                const outcome = applyDelivery(
                    match,
                    innings,
                    delivery
                );

                const nextVersion =
                    match.version + 1;


                // STORE INDIVIDUAL DELIVERY

                await Delivery.create(

                    [{
                        matchId,

                        deliveryId:
                            delivery.deliveryId,

                        inningsNumber:
                            delivery.inningsNumber,

                        sequence: nextVersion,

                        payload: delivery,

                        payloadHash,

                        outcome,

                        resultingVersion: nextVersion
                    }],

                    { session }
                );


                // ATOMIC CONDITIONAL MATCH UPDATE

                const updatedMatch =
                    await Match.findOneAndUpdate(

                        {
                            _id: matchId,

                            version:
                                delivery.expectedVersion
                        },

                        {
                            $set: {
                                innings: match.innings,

                                currentInnings:
                                    match.currentInnings,

                                status: match.status
                            },

                            $inc: {
                                version: 1
                            }
                        },

                        {
                            new: true,

                            runValidators: true,

                            session
                        }

                    ).lean();

                if (!updatedMatch) {

                    throw createError(
                        "Concurrent scoring conflict",
                        409
                    );
                }


                // RETURN UPDATED SCORECARD

                return {

                    ...formatScorecard(updatedMatch),

                    duplicate: false
                };
            },

            {
                readPreference: "primary",

                readConcern: {
                    level: "snapshot"
                },

                writeConcern: {
                    w: "majority"
                }
            }
        );

    } catch (error) {


        // HANDLE DUPLICATE KEY RACES AND UNCERTAIN COMMITS

        const uncertainCommit =
            error.hasErrorLabel?.(
                "UnknownTransactionCommitResult"
            );

        if (
            error.code === 11000 ||
            uncertainCommit
        ) {

            const existingDelivery =
                await Delivery.findOne({

                    matchId,

                    deliveryId: delivery.deliveryId

                }).lean();

            if (existingDelivery) {

                validateDuplicate(
                    existingDelivery,
                    payloadHash
                );

                const currentMatch =
                    await Match.findById(
                        matchId
                    ).lean();

                if (!currentMatch) {

                    throw createError(
                        "Match state not found",
                        500
                    );
                }

                return {

                    ...formatScorecard(currentMatch),

                    duplicate: true
                };
            }

            if (uncertainCommit) {

                throw createError(
                    "Retry using the same delivery ID",
                    503
                );
            }

            throw createError(
                "Concurrent delivery conflict",
                409
            );
        }


        // HANDLE INVALID CRICKET RULE INPUTS

        if (error instanceof RangeError) {

            throw createError(
                error.message,
                400
            );
        }

        throw error;

    } finally {

        await session.endSession();
    }
};


// API 03: GET CURRENT SCORECARD

const getCurrentScorecard = async (matchId) => {

    try {

        const match =
            await matchCrudService.getById(matchId);

        if (!match) {

            return null;
        }

        return formatScorecard(match);

    } catch (error) {

        throw createError(
            "Scorecard retrieval failed",
            500
        );
    }
};


module.exports = {

    initializeMatch,

    submitDelivery,

    getCurrentScorecard
};


/**
 * TEST REPORT:
 *
 * Total Tests     : 0
 * Total Succeeded : 0
 * Total Failed    : 0
 *
 * INDIVIDUAL TEST RESULTS:
 * Unit Testing        : Total: 0 | Succeeded: 0 | Failed: 0 | NOT RUN
 * Integration Testing : Total: 0 | Succeeded: 0 | Failed: 0 | NOT RUN
 * Mutation Testing    : Total: 0 | Killed: 0 | Survived: 0 | NOT RUN
 * E2E Testing         : Total: 0 | Succeeded: 0 | Failed: 0 | NOT RUN
 * Regression Testing  : Total: 0 | Succeeded: 0 | Failed: 0 | NOT RUN
 *
 * Last Verified: Not yet verified
 */