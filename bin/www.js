require("dotenv").config();

const app = require("../src/app");

const connectDatabase = require(
    "../src/config/database"
);

const PORT = Number(process.env.PORT || 5001);

const startServer = async () => {
    try {
        await connectDatabase();

        const server = app.listen(PORT, () => {
            console.log(
                `Kreeda Scoring Engine running on port ${PORT}`
            );
        });

        server.on("error", (error) => {
            console.error("Server error:", error.message);
            process.exit(1);
        });

    } catch (error) {
        console.error("Startup failed:", error.message);
        process.exit(1);
    }
};

startServer();