/**
 * SIMPLE UNDERSTANDING:
 * Receives scoring requests from the main Kreeda backend.
 * Returns match information, updated scores and appropriate error messages.
 *
 * BUSINESS LOGIC:
 * Reuses generic CRUD controllers for match creation and retrieval.
 * Delegates delivery submissions to the transactional scoring service.
 * Returns standardized success and error responses.
 * Separates HTTP communication from cricket business logic.
 *
 * SUMMARY:
 * HTTP controller for cricket scoring operations.
 * Integrates reusable CRUD controller functionality.
 * Exposes match initialization, delivery submission and scorecard retrieval handlers.
 */

const createCrudController = require(
    "../utils/crud.controller"
);

const scoringService = require(
    "../services/scoring.service"
);

const {
    sendSuccessResponse,
    sendErrorResponse
} = require("../utils/response");


// REUSE SENIOR'S CRUD CONTROLLER

const matchCrudController =
    createCrudController(

        {
            create:
                scoringService.initializeMatch,

            getById:
                scoringService.getCurrentScorecard
        },

        "Match"
    );


// INITIALIZE MATCH

const initializeMatch =
    matchCrudController.create;


// GET CURRENT SCORECARD

const getCurrentScorecard =
    matchCrudController.getOne;


// SUBMIT DELIVERY

const submitDelivery = async (req, res) => {

    try {

        const result =
            await scoringService.submitDelivery(

                req.params.id,

                req.body
            );

        const message = result.duplicate

            ? "Delivery already processed"

            : "Delivery processed successfully";

        return sendSuccessResponse(

            res,

            message,

            result
        );

    } catch (error) {

        console.error(
            "SUBMIT DELIVERY:",
            error.message
        );

        return sendErrorResponse(

            res,

            error.message,

            error.statusCode || 500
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