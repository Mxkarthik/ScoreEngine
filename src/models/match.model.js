/**
 * SIMPLE UNDERSTANDING:
 * Stores the latest cricket match score and individual player performances.
 * Allows the platform to display the current scorecard without recalculating past deliveries.
 *
 * BUSINESS LOGIC:
 * Maintains match configuration, teams, innings and player statistics.
 * Tracks runs, wickets, legal deliveries, extras and active players.
 * Stores match and innings lifecycle statuses.
 * Maintains a state version for conditional concurrent score updates.
 *
 * SUMMARY:
 * Defines the MongoDB schema for cricket match state.
 * Embeds team, innings, batting, bowling and extras information.
 * Provides the authoritative persisted state for scorecard retrieval.
 */

const mongoose = require("mongoose");

const {
    BALLS_PER_OVER,
    MATCH_STATUS,
    INNINGS_STATUS
} = require("../constants/cricket.constants");

const { Schema } = mongoose;


// TEAM SCHEMA

const teamSchema = new Schema({
    teamId: {
        type: String,
        required: true
    },

    playerIds: [{
        type: String,
        required: true
    }]

}, { _id: false });


// BATTING STATISTICS SCHEMA

const battingStatsSchema = new Schema({
    playerId: {
        type: String,
        required: true
    },

    runs: {
        type: Number,
        default: 0,
        min: 0
    },

    ballsFaced: {
        type: Number,
        default: 0,
        min: 0
    },

    fours: {
        type: Number,
        default: 0,
        min: 0
    },

    sixes: {
        type: Number,
        default: 0,
        min: 0
    },

    isOut: {
        type: Boolean,
        default: false
    },

    dismissalType: {
        type: String,
        default: null
    }

}, { _id: false });


// BOWLING STATISTICS SCHEMA

const bowlingStatsSchema = new Schema({
    playerId: {
        type: String,
        required: true
    },

    legalBalls: {
        type: Number,
        default: 0,
        min: 0
    },

    runsConceded: {
        type: Number,
        default: 0,
        min: 0
    },

    wickets: {
        type: Number,
        default: 0,
        min: 0
    },

    wides: {
        type: Number,
        default: 0,
        min: 0
    },

    noBalls: {
        type: Number,
        default: 0,
        min: 0
    }

}, { _id: false });


// EXTRAS SCHEMA

const extrasSchema = new Schema({
    wide: {
        type: Number,
        default: 0,
        min: 0
    },

    noBall: {
        type: Number,
        default: 0,
        min: 0
    },

    bye: {
        type: Number,
        default: 0,
        min: 0
    },

    legBye: {
        type: Number,
        default: 0,
        min: 0
    }

}, { _id: false });


// INNINGS SCHEMA

const inningsSchema = new Schema({
    inningsNumber: {
        type: Number,
        required: true
    },

    battingTeamId: {
        type: String,
        required: true
    },

    bowlingTeamId: {
        type: String,
        required: true
    },

    totalRuns: {
        type: Number,
        default: 0,
        min: 0
    },

    wickets: {
        type: Number,
        default: 0,
        min: 0
    },

    legalBalls: {
        type: Number,
        default: 0,
        min: 0
    },

    extras: {
        type: extrasSchema,
        default: () => ({})
    },

    strikerId: {
        type: String,
        default: null
    },

    nonStrikerId: {
        type: String,
        default: null
    },

    currentBowlerId: {
        type: String,
        default: null
    },

    battingStats: {
        type: [battingStatsSchema],
        default: []
    },

    bowlingStats: {
        type: [bowlingStatsSchema],
        default: []
    },

    status: {
        type: String,
        enum: Object.values(INNINGS_STATUS),
        default: INNINGS_STATUS.IN_PROGRESS
    }

}, { _id: false });


// MAIN MATCH SCHEMA

const matchSchema = new Schema({

    _id: {
        type: String,
        required: true
    },

    teams: {
        type: [teamSchema],
        required: true
    },

    oversPerInnings: {
        type: Number,
        required: true,
        min: 1
    },

    ballsPerOver: {
        type: Number,
        default: BALLS_PER_OVER
    },

    currentInnings: {
        type: Number,
        default: 1
    },

    innings: {
        type: [inningsSchema],
        default: []
    },

    status: {
        type: String,
        enum: Object.values(MATCH_STATUS),
        default: MATCH_STATUS.IN_PROGRESS
    },

    version: {
        type: Number,
        default: 0,
        min: 0
    }

}, {
    timestamps: true,
    versionKey: false,
    collection: "matches"
});


// EXPORT MATCH MODEL

module.exports = mongoose.model(
    "Match",
    matchSchema
);