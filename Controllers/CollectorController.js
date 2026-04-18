const CollectorRepository = require("../Repositories/CollectorRepository");

class CollectorController {

    saveRequest = async (req, res) => {
        try {
            const response = await CollectorRepository.saveCollector(req.body);

            if (response.Status === "OK") {
                return res.status(200).json(response);
            } else {
                return res.status(400).json(response);
            }
        } catch (error) {
            return res.status(500).json({
                Status: "Fail",
                Result: error.message
            });
        }
    };

    loginRequest = async (req, res) => {
        try {
            const response = await CollectorRepository.loginCollector(req.body);

            if (response.Status === "OK") {
                return res.status(200).json(response);
            } else {
                return res.status(400).json(response);
            }
        } catch (error) {
            return res.status(500).json({
                Status: "Fail",
                Result: error.message
            });
        }
    };

    listRequest = async (req, res) => {
        try {
            const response = await CollectorRepository.listCollectors();

            if (response.Status === "OK") {
                return res.status(200).json(response);
            } else {
                return res.status(400).json(response);
            }
        } catch (error) {
            return res.status(500).json({
                Status: "Fail",
                Result: error.message
            });
        }
    };
    changePasswordRequest = async (req, res) => {
    try {
        const response = await CollectorRepository.changePassword(req.body);

        if (response.Status === "OK") {
            return res.status(200).json(response);
        } else {
            return res.status(400).json(response);
        }
    } catch (error) {
        return res.status(500).json({
            Status: "Fail",
            Result: error.message
        });
    }
};
    forgotPasswordRequest = async (req, res) => {
    try {
        const response = await CollectorRepository.forgotPassword(req.body);

        if (response.Status === "OK") {
            return res.status(200).json(response);
        } else {
            return res.status(400).json(response);
        }
    } catch (error) {
        return res.status(500).json({
            Status: "Fail",
            Result: error.message
        });
    }
};
profileRequest = async (req, res) => {
    try {
        const { collector_id } = req.params;

        const response = await CollectorRepository.getProfile({ collector_id });

        if (response.Status === "OK") {
            return res.status(200).json(response);
        } else {
            return res.status(400).json(response);
        }
    } catch (error) {
        return res.status(500).json({
            Status: "Fail",
            Result: error.message
        });
    }
};
changeProfileRequest = async (req, res) => {
    try {
        const { collector_id } = req.params;

        const response = await CollectorRepository.changeProfile({
            collector_id,
            ...req.body
        });

        if (response.Status === "OK") {
            return res.status(200).json(response);
        } else {
            return res.status(400).json(response);
        }
    } catch (error) {
        return res.status(500).json({
            Status: "Fail",
            Result: error.message
        });
    }
};

    // insert collector stock
    insertCollectorStockRequest = async (req, res) => {
        const response = await CollectorRepository.insertCollectorStock(req.body);

        if (response.Status === "OK") {
            return res.status(200).json(response);
        } else {
            return res.status(400).json(response);
        }
    };

    // update collector stock quantity
    updateCollectorStockQuantityRequest = async (req, res) => {
        const response = await CollectorRepository.updateCollectorStockQuantity(req.body);

        if (response.Status === "OK") {
            return res.status(200).json(response);
        } else {
            return res.status(400).json(response);
        }
    };
    savePriceSetup = async (req, res) => {
        try {
            const { collector_id, prices } = req.body;

            // Basic Validation
            if (!collector_id || !prices || !Array.isArray(prices)) {
                return res.status(400).json({
                    Status: "Fail",
                    Result: "Collector ID and prices array are required."
                });
            }

            // Call the repository method
            const response = await CollectorRepository.setupCollectorPrices(req.body);
            
            if (response.Status === "OK") {
                res.status(200).json(response);
            } else {
                res.status(500).json(response);
            }
        } catch (error) {
            res.status(500).json({ 
                Status: "Fail", 
                Result: error.message 
            });
        }
    };
getPrices = async (req, res) => {
    const { id } = req.params;
    const response = await CollectorRepository.getCollectorPrices(id);
    res.status(response.Status === "OK" ? 200 : 500).json(response);
};
   



    // updateStatusRequest = async (req, res) => {
    //     try {
    //         const response = await CollectorRepository.updateCollectorStatus(req.body);

    //         if (response.Status === "OK") {
    //             return res.status(200).json(response);
    //         } else {
    //             return res.status(400).json(response);
    //         }
    //     } catch (error) {
    //         return res.status(500).json({
    //             Status: "Fail",
    //             Result: error.message
    //         });
    //     }
    // };
}

module.exports = new CollectorController();