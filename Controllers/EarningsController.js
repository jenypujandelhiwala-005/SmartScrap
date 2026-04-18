const EarningsRepository = require("../Repositories/EarningsRepository");

const EarningsController = {

    SellerEarning: async (req, res) => {

        const response = await EarningsRepository.SellerEarning(req.body);

        if (response.Status == "OK") {
            res.status(200).json(response);
        }
        else {
            res.status(400).json(response);
        }

    }

}

module.exports = EarningsController;