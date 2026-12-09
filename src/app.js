const express = require("express");

const {
    sendErrorResponse
} = require("./utils/response");

const app = express();

app.disable("x-powered-by");

app.use(express.json({
    limit: "100kb"
}));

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