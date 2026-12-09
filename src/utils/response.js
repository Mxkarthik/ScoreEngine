const sendSuccessResponse = (
    res,
    message,
    data = null,
    statusCode = 200
) => {
    return res.status(statusCode).json({
        success: true,
        message,
        data
    });
};

const sendErrorResponse = (
    res,
    message,
    statusCode = 400
) => {
    return res.status(statusCode).json({
        success: false,
        message: statusCode >= 500
            ? "Internal server error"
            : message
    });
};

module.exports = {
    sendSuccessResponse,
    sendErrorResponse
};