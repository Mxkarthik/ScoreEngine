/**
 * SIMPLE UNDERSTANDING:
 * Starts the independent Kreeda cricket scoring service.
 * Ensures database storage is ready before processing match information.
 *
 * BUSINESS LOGIC:
 * Loads application environment variables.
 * Establishes MongoDB connectivity during startup.
 * Initializes scoring models and ensures delivery indexes exist.
 * Starts the HTTP server only after successful database preparation.
 *
 * SUMMARY:
 * Application entry point for the scoring microservice.
 * Coordinates database initialization and HTTP server startup.
 * Prevents service startup when critical initialization fails.
 */

require("dotenv").config();

const mongoose = require("mongoose");

const app = require("../src/app");

const connectDatabase = require(
    "../src/config/database"
);

const Match = require(
    "../src/models/match.model"
);

const Delivery = require(
    "../src/models/delivery.model"
);

const PORT = Number(
    process.env.PORT || 5001
);


const startServer = async () => {

    try {


        // CONNECT DATABASE

        await connectDatabase();


        // INITIALIZE DATABASE MODELS

        await Match.init();

        await Delivery.init();

        await Delivery.createIndexes();

        console.log(
            "Scoring models and indexes initialized"
        );


        // VERIFY DATABASE TOPOLOGY

        const topology =
            await mongoose.connection.db
                .admin()
                .command({
                    hello: 1
                });

        if (
            !topology.setName &&
            topology.msg !== "isdbgrid"
        ) {

            throw new Error(
                "MongoDB replica set or sharded cluster is required"
            );
        }

        console.log(
            "Transaction-capable MongoDB topology detected"
        );


        // START HTTP SERVER

        const server = app.listen(

            PORT,

            () => {

                console.log(
                    `Kreeda Scoring Engine running on port ${PORT}`
                );
            }
        );


        // HANDLE SERVER ERRORS

        server.on("error", (error) => {

            console.error(
                "Server error:",
                error.message
            );

            process.exit(1);
        });

    } catch (error) {

        console.error(
            "Startup failed:",
            error.message
        );

        process.exit(1);
    }
};


startServer();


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