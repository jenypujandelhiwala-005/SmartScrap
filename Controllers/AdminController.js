const AdminRepository = require("../Repositories/AdminRepository")

class AdminController {

    saveRequest = async (req, res) => {

        try {

            const response = await AdminRepository.saveAdmin(req.body)

            if (response.Status == "OK") {
                return res.status(200).json(response);
            }
            else {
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
            // Call the loginAdmin method from the Repository
            const response = await AdminRepository.loginAdmin(req.body);

            if (response.Status === "OK") {
                // Success: Status 200
                return res.status(200).json(response);
            } else {
                // Logic error (wrong password/email): Status 400
                return res.status(400).json(response);
            }

        } catch (error) {
            // Server error: Status 500
            return res.status(500).json({
                Status: "Fail",
                Result: error.message
            });
        }
    };
    
    listProfileRequest = async (req, res) => {
    try {

        const { id } = req.params;

        const response = await AdminRepository.listProfile({ id });

        if (response.Status == "OK") {
            return res.status(200).json(response);
        } 
        else {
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
            const response = await AdminRepository.forgotPassword(req.body);

            if (response.Status == "OK") {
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

        const response = await AdminRepository.changePassword(req.body);

        if (response.Status == "OK") {
            return res.status(200).json(response);
        }
        else {
            return res.status(400).json(response);
        }

    } catch (error) {

        return res.status(500).json({
            Status: "Fail",
            Result: error.message
        });

    }

};
listPendingCollectorsRequest = async (req, res) => {
        try {
            const response = await AdminRepository.listPendingCollectors();

            if (response.Status == "OK") {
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

    updateCollectorRequestStatusRequest = async (req, res) => {
        try {
            const response = await AdminRepository.updateCollectorRequestStatus(req.body);

            if (response.Status == "OK") {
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
    listProfileRequest = async (req, res) => {
    try {
        const { id } = req.params;

        const response = await AdminRepository.listProfile({ id });

        if (response.Status == "OK") {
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
listAllCollectorsRequest = async (req, res) => {

    try {

        const response = await AdminRepository.listAllCollectors();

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

}

module.exports = new AdminController()
