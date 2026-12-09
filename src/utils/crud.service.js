    const createCrudService = (Model) => ({

        // CREATE
        create: async (data) => {
            return await Model.create(data);
        },

        // GET ALL
        getAll: async (filter = {}, options = {}) => {

            const {
                page = 1,
                limit = 20,
                sort = { createdAt: -1 }
            } = options;

            const skip =
                (Number(page) - 1) * Number(limit);

            const [data, total] =
                await Promise.all([
                    Model.find(filter)
                        .sort(sort)
                        .skip(skip)
                        .limit(Number(limit))
                        .lean(),

                    Model.countDocuments(filter)
                ]);

            return {
                data,
                pagination: {
                    page: Number(page),
                    limit: Number(limit),
                    total,
                    totalPages:
                        Math.ceil(
                            total / Number(limit)
                        )
                }
            };
        },

        // GET ONE
        getById: async (id) => {

            return await Model.findById(id);
        },

        // UPDATE
        update: async (id, data) => {

            return await Model.findByIdAndUpdate(
                id,
                data,
                {
                    new: true,
                    runValidators: true
                }
            );
        },

        // DELETE
        remove: async (id) => {

            return await Model.findByIdAndDelete(id);
        }

    });

    module.exports =
        createCrudService;