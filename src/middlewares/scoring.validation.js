/**
 * SIMPLE UNDERSTANDING:
 * Checks match and delivery information before processing it.
 * Prevents incorrect or incomplete information from entering the scoring engine.
 *
 * BUSINESS LOGIC:
 * Validates incoming match initialization and delivery payloads.
 * Enforces supported player identifiers, scoring values and dismissal types.
 * Normalizes optional delivery fields using predefined defaults.
 * Rejects invalid request parameters before executing business operations.
 *
 * SUMMARY:
 * Centralized request validation middleware.
 * Uses Zod schemas for match and delivery validation.
 * Protects scoring services from malformed API requests.
 */

const { z } = require("zod");

const {
    WICKET_TYPES
} = require("../constants/cricket.constants");

const {
    sendErrorResponse
} = require("../utils/response");


const identifier = z.string().trim().min(1).max(100);

const runValue = z.number().int().min(0).max(20);


// TEAM SCHEMA

const teamSchema = z.object({

    teamId: identifier,

    playerIds: z.array(identifier).min(2).max(11)

}).strict();


// MATCH INITIALIZATION SCHEMA

const initializeMatchSchema = z.object({

    matchId: identifier,

    oversPerInnings: z.number().int().min(1).max(50),

    battingTeam: teamSchema,

    bowlingTeam: teamSchema,

    strikerId: identifier,

    nonStrikerId: identifier,

    bowlerId: identifier

}).strict();


// EXTRAS SCHEMA

const extrasSchema = z.object({

    wide: runValue.default(0),

    noBall: z.number().int().min(0).max(1).default(0),

    bye: runValue.default(0),

    legBye: runValue.default(0)

}).strict();


// WICKET SCHEMA

const wicketSchema = z.object({

    type: z.enum(Object.values(WICKET_TYPES)),

    playerId: identifier,

    nextBatterId: identifier.optional(),

    survivorEnd: z.enum([
        "STRIKER",
        "NON_STRIKER"
    ]).optional()

}).strict();


// DELIVERY SUBMISSION SCHEMA

const submitDeliverySchema = z.object({

    deliveryId: identifier,

    expectedVersion: z.number().int().min(0).max(
        Number.MAX_SAFE_INTEGER
    ),

    inningsNumber: z.number().int().min(1).max(2),

    strikerId: identifier,

    nonStrikerId: identifier.optional(),

    bowlerId: identifier,

    batRuns: runValue.default(0),

    completedRuns: runValue.default(0),

    boundary: z.union([
        z.literal(0),
        z.literal(4),
        z.literal(6)
    ]).default(0),

    extras: extrasSchema.default({
        wide: 0,
        noBall: 0,
        bye: 0,
        legBye: 0
    }),

    wicket: wicketSchema.nullable().default(null)

}).strict();


// REUSABLE REQUEST BODY VALIDATION

const validateBody = (schema) => {

    return (req, res, next) => {

        const result = schema.safeParse(req.body);

        if (!result.success) {

            const message = result.error.issues
                .map((issue) => {

                    return `${issue.path.join(".") || "body"}: ${issue.message}`;

                })
                .join("; ");

            return sendErrorResponse(
                res,
                message,
                400
            );
        }

        req.body = result.data;

        next();
    };
};


// MATCH ID PARAMETER VALIDATION

const validateMatchId = (req, res, next) => {

    const result = identifier.safeParse(
        req.params.id
    );

    if (!result.success) {

        return sendErrorResponse(
            res,
            "Invalid match identifier",
            400
        );
    }

    req.params.id = result.data;

    next();
};


module.exports = {

    validateInitializeMatch:
        validateBody(initializeMatchSchema),

    validateSubmitDelivery:
        validateBody(submitDeliverySchema),

    validateMatchId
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