const { connectDB } = require("../dbConfig");
const ComplaintRepository = {

    SellerComplaint: async (data) => {

        try {
            const db = await connectDB();
            const { seller_id, pickup_id, message } = data;
            const complaint_id = "CMP" + Date.now();

            await db.collection("seller_complaints").insertOne({
                complaint_id,
                seller_id,
                pickup_id,
                message,
                status: "open",
                created_at: new Date()
            });
            return {
                Status: "OK",
                Message: "Seller compplaint submitted"
            };
        }
        catch (error) {
            return {
                Status: "Fail",
                Message: error.message
            };
        }
    },

    CollectorComplaint: async (data) => {

        try {

            const db = await connectDB();
            const { collector_id, pickup_id, message } = data;
            const complaint_id = "CMP" + Date.now();

            await db.collection("collector_complaints").insertOne({
                complaint_id,
                collector_id,
                pickup_id,
                message,
                status: "open",
                created_at: new Date()
            });

            return {
                Status: "OK",
                Message: "Collector complaint submitted"
            };
        }
        catch (error) {
            return {
                Status: "Fail",
                Message: error.message
            };
        }

    },

    GetSellerComplaints: async () => {

        try {

            const db = await connectDB();
            const complaints = await db.collection("seller_complaints").find().toArray();

            return {
                Status: "OK",
                Data: complaints
            };
        }
        catch (error) {
            return {
                Status: "Fail",
                Message: error.message
            };
        }
    },

    GetCollectorComplaints: async () => {

        try {

            const db = await connectDB();
            const complaints = await db.collection("collector_complaints").find().toArray();

            return {
                Status: "OK",
                Data: complaints
            };
        }
        catch (error) {
            return {
                Status: "Fail",
                Message: error.message
            };
        }
    },

    ResolveSellerComplaint: async (complaint_id) => {

        try {
            const db = await connectDB();
            await db.collection("seller_complaints").updateOne(
                {complaint_id:complaint_id },
                {
                    $set:{status:"resolved"}
                });
                    return {
                Status: "OK",
                Message: "Seller complaint resolved"
            };
        }
        catch (error) {
            return {
                Status: "Fail",
                Message: error.message
            };
        }
    },
    ResolveCollectorComplaint: async (complaint_id) => {

        try {

            const db = await connectDB();

            await db.collection("collector_complaints").updateOne(
                { complaint_id: complaint_id },
                {
                    $set: {
                        status: "resolved"
                    }
                }
            );

            return {
                Status: "OK",
                Message: "Collector complaint resolved"
            };

        } catch (error) {

            return {
                Status: "Fail",
                Message: error.message
            };

        }

    }
}
module.exports=ComplaintRepository;