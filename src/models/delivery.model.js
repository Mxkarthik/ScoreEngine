/**
 * SIMPLE UNDERSTANDING:
 * Records every delivery bowled during a cricket match.
 * Helps prevent repeated delivery submissions from being counted multiple times.
 *
 * BUSINESS LOGIC:
 * Stores delivery inputs and their calculated scoring outcomes.
 * Enforces unique delivery identifiers within each match.
 * Maintains a unique delivery sequence and resulting match version.
 * Stores a payload hash for identifying conflicting duplicate submissions.
 *
 * SUMMARY:
 * Defines the MongoDB schema for individual delivery records.
 * Establishes unique compound indexes for identity and ordering.
 * Supports delivery history and transactional scoring consistency.
 */

const mongoose = require("mongoose");

const { Schema } = mongoose;


// DELIVERY OUTCOME SCHEMA

const outcomeSchema = new Schema({

    totalRuns: {
        type: Number,
        required: true,
        min: 0
    },

    isLegalDelivery: {
        type: Boolean,
        required: true
    },

    isWicket: {
        type: Boolean,
        required: true
    },

    bowlerWicket: {
        type: Boolean,
        required: true
    }

}, { _id: false });


// MAIN DELIVERY SCHEMA

const deliverySchema = new Schema({

    matchId: {
        type: String,
        required: true
    },

    deliveryId: {
        type: String,
        required: true
    },

    inningsNumber: {
        type: Number,
        required: true
    },

    sequence: {
        type: Number,
        required: true,
        min: 1
    },

    payload: {
        type: Schema.Types.Mixed,
        required: true
    },

    payloadHash: {
        type: String,
        required: true
    },

    outcome: {
        type: outcomeSchema,
        required: true
    },

    resultingVersion: {
        type: Number,
        required: true
    }

}, {
    timestamps: true,
    versionKey: false,
    collection: "deliveries"
});


// UNIQUE DELIVERY INDEX
// Prevents multiple records for the same logical delivery.

deliverySchema.index(
    {
        matchId: 1,
        deliveryId: 1
    },
    {
        unique: true
    }
);


// UNIQUE SEQUENCE INDEX
// Prevents multiple deliveries occupying the same match sequence.

deliverySchema.index(
    {
        matchId: 1,
        sequence: 1
    },
    {
        unique: true
    }
);


// EXPORT DELIVERY MODEL

module.exports = mongoose.model(
    "Delivery",
    deliverySchema
);