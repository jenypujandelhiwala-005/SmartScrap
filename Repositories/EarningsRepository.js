const { connectDB } = require("../dbConfig");

const EarningsRepository = {

    SellerEarning: async (data) => {

        try {

            const db = await connectDB();

            const { seller_id, pickup_id, amount } = data;

            const earning_id = "ERN" + Date.now();

            // Get all items of this pickup
            const items = await db.collection("pickup_items")
                .find({ pickup_id: pickup_id })
                .toArray();

            let totalAmount = 0;

            items.forEach(item => {
                totalAmount += item.total_amount;
            });

            await db.collection("seller_earnings").insertOne({
                earning_id,
                seller_id,
                pickup_id,
                amount:totalAmount,
                payment_status: "pending",
                payment_date: null
            });

            return {
                Status: "OK",
                Message: "Seller earning created"
            };

        }
        catch (error) {

            return {
                Status: "Fail",
                Message: error.message
            }

        }

    }

}

module.exports = EarningsRepository;