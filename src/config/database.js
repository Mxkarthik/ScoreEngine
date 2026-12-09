const mongoose = require("mongoose");

const connectDatabase = async () => {
    const uri = process.env.MONGODB_URI;
    const dbName = process.env.MONGODB_DB_NAME;

    if (!uri || !dbName) {
        throw new Error("MongoDB configuration is missing");
    }

    await mongoose.connect(uri, {
        dbName,
        serverSelectionTimeoutMS: 10000
    });

    console.log(
        `MongoDB connected: ${mongoose.connection.name}`
    );
};

module.exports = connectDatabase;