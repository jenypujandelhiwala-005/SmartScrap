const { connectDB } = require("../dbConfig");

const ReviewRepository = {

    AddReview: async (data) => {

        try {

            const db = await connectDB();

            const rating_id = "RAT" + Date.now();

            const review = {
                rating_id: rating_id,
                seller_id: data.seller_id,
                collector_id: data.collector_id,
                pickup_id: data.pickup_id,
                rating: parseInt(data.rating),
                feedback: data.feedback,
                date: new Date()
            };

            await db.collection("reviews").insertOne(review);

            return {
                Status: "OK",
                Message: "Review added successfully",
                Data: review
            };

        } catch (error) {

            return {
                Status: "Error",
                Message: error.message
            };
        }
    },



    // Seller can see their reviews
    GetSellerReviews: async (data) => {

        try {

            const db = await connectDB();

            const reviews = await db.collection("reviews")
                .find({ seller_id: data.seller_id })
                .toArray();

            return {
                Status: "OK",
                Data: reviews
            };

        } catch (error) {

            return {
                Status: "Error",
                Message: error.message
            };
        }
    },



    // Admin seller wise rating summary
    GetSellerRatingSummary: async () => {

        try {

            const db = await connectDB();

            const result = await db.collection("reviews").aggregate([

                {
                    $group: {
                        _id: "$seller_id",
                        average_rating: { $avg: "$rating" },
                        total_reviews: { $sum: 1 }
                    }
                }

            ]).toArray();

            return {
                Status: "OK",
                Data: result
            };

        } catch (error) {

            return {
                Status: "Error",
                Message: error.message
            };
        }
    }

};

module.exports = ReviewRepository;