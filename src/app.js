/**
 * SIMPLE UNDERSTANDING:
 * Configures the independent Kreeda scoring application.
 * Receives scoring requests and returns appropriate API responses.
 *
 * BUSINESS LOGIC:
 * Initializes Express and configures JSON request processing.
 * Registers versioned cricket scoring API routes.
 * Handles unsupported routes and unexpected request errors.
 * Exports the application independently of server startup.
 *
 * SUMMARY:
 * Central Express application configuration.
 * Connects scoring routes and request handling middleware.
 * Supports independent HTTP startup and application testing.
 */

const express = require("express");

const scoringRoutes = require(
    "./routes/scoring.routes"
);

const {
    sendErrorResponse
} = require("./utils/response");

const app = express();

app.disable("x-powered-by");

app.use(express.json({
    limit: "100kb"
}));


app.use(
    "/api/v1/matches",
    scoringRoutes
);

// Scoring routes will be registered here.

// Route not found
app.use((req, res) => {
    return sendErrorResponse(
        res,
        "Route not found",
        404
    );
});

// Error handler
app.use((error, req, res, next) => {
    console.error(error);

    if (res.headersSent) {
        return next(error);
    }

    return sendErrorResponse(
        res,
        error.message,
        error.statusCode || error.status || 500
    );
});

module.exports = app;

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