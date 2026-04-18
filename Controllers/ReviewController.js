const ReviewRepository = require("../Repositories/ReviewRepository");


const ReviewController = {

    AddReview: async (req, res) => {

        const response = await ReviewRepository.AddReview(req.body);

        if (response.Status === "OK") {
            res.json(response);
        } else {
            res.status(500).json(response);
        }

    },


    GetSellerReviews: async (req, res) => {

        const response = await ReviewRepository.GetSellerReviews(req.body);

        if (response.Status === "OK") {
            res.json(response);
        } else {
            res.status(500).json(response);
        }

    },


    GetSellerRatingSummary: async (req, res) => {

        const response = await ReviewRepository.GetSellerRatingSummary();

        if (response.Status === "OK") {
            res.json(response);
        } else {
            res.status(500).json(response);
        }

    }

};

module.exports = ReviewController;