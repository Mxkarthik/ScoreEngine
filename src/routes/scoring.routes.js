/**
 * SIMPLE UNDERSTANDING:
 * Defines the three operations available to the main Kreeda backend.
 * Allows matches to be initialized, deliveries recorded and scorecards retrieved.
 *
 * BUSINESS LOGIC:
 * Registers the match initialization endpoint.
 * Registers delivery submission and scorecard retrieval endpoints.
 * Applies request validation before controller execution.
 * Delegates business operations to the scoring controller.
 *
 * SUMMARY:
 * REST API routing module for cricket scoring.
 * Connects validation middleware with controller functions.
 * Exposes the three required scoring microservice endpoints.
 */

const express = require("express");

const scoringController = require(
    "../controllers/scoring.controller"
);

const {

    validateInitializeMatch,

    validateSubmitDelivery,

    validateMatchId

} = require("../middlewares/scoring.validation");

const router = express.Router();


// API 01: INITIALIZE MATCH

router.post(

    "/",

    validateInitializeMatch,

    scoringController.initializeMatch
);


// API 02: SUBMIT DELIVERY

router.post(

    "/:id/deliveries",

    validateMatchId,

    validateSubmitDelivery,

    scoringController.submitDelivery
);


// API 03: GET CURRENT SCORECARD

router.get(

    "/:id/scorecard",

    validateMatchId,

    scoringController.getCurrentScorecard
);


module.exports = router;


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