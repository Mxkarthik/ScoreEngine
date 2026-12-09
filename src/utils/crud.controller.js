
const {
    sendSuccessResponse,
    sendErrorResponse
} = require("./response");

const createCrudController = (
    service,
    resourceName
) => {

    return {

        // CREATE
        create: async (req, res) => {

            try {
                const result = await service.create(req.body);
                return sendSuccessResponse(res, `${resourceName} created successfully.`, result);
            } catch (error) {
                console.error(`❌ CREATE ${resourceName}:`, error);
                return sendErrorResponse(
                    res, error.message, error.statusCode || 400);}},
        // GET ALL
        getAll: async (req, res) => {
            try {
                const {
                    page,
                    limit,
                    sort,
                    ...filter
                } = req.query;

                const result =
                    await service.getAll(
                        filter, {page, limit, sort});
                return sendSuccessResponse(
                    res, `${resourceName}s fetched successfully.`, result
                );

            } catch (error) {
                console.error(`❌ GET ${resourceName}s:`, error);
                return sendErrorResponse(res, error.message, error.statusCode || 400);}},
        // GET ONE
        getOne: async (req, res) => {
            try {
                const result = await service.getById(req.params.id);
                if (!result) {
                    return sendErrorResponse(res, `${resourceName} not found.`, 404);}
                return sendSuccessResponse(
                    res, `${resourceName} fetched successfully.`, result);
            } catch (error) {
                console.error(`❌ GET ${resourceName}:`, error);
                return sendErrorResponse(
                    res, error.message, error.statusCode || 400);}},
        // UPDATE
        update: async (req, res) => {
            try {
                const result =
                    await service.update(req.params.id, req.body);
                if (!result) {
                    return sendErrorResponse(
                        res, `${resourceName} not found.`, 404);}

                return sendSuccessResponse(
                    res, `${resourceName} updated successfully.`, result);
            } catch (error) {
                console.error(`❌ UPDATE ${resourceName}:`, error);
                return sendErrorResponse(
                    res, error.message, error.statusCode || 400);}},


        // DELETE
        remove: async (req, res) => {
            try {
                const result =
                    await service.remove(
                        req.params.id
                    );
                if (!result) {
                    return sendErrorResponse(res, `${resourceName} not found.`, 404);}
                return sendSuccessResponse(
                    res, `${resourceName} deleted successfully.`, result);
            } catch (error) {
                console.error(`❌ DELETE ${resourceName}:`, error);
                return sendErrorResponse(res, error.message, error.statusCode || 400);}}};
};

module.exports =
    createCrudController;