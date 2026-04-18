const { connectDB } = require("../dbConfig");

const crypto = require("crypto");

class SubscriptionPlanRepository {

    // Insert Subscription Plan
    savePlan = async (data) => {
        try {
            const db = await connectDB();

            const {
                plan_name,
                duration_months,
                price,
                description,
                status
            } = data;

            // Validation
            if (!plan_name || duration_months === undefined || price === undefined || !description) {
                return {
                    Status: "Fail",
                    Result: "All fields are required"
                };
            }

            // Check duplicate plan name
            const existingPlan = await db.collection("subscription_plans").findOne({
                plan_name: plan_name
            });

            if (existingPlan && existingPlan.status === true) {
                return {
                    Status: "Fail",
                    Result: "Plan already exists"
                };
            }

            // If same plan exists but inactive, reactivate it
            if (existingPlan && existingPlan.status === false) {
                await db.collection("subscription_plans").updateOne(
                    { plan_name: plan_name },
                    {
                        $set: {
                            duration_months: parseInt(duration_months),
                            price: parseFloat(price),
                            description: description,
                            status: status !== undefined ? status : true,
                            created_at: new Date()
                        }
                    }
                );

                return {
                    Status: "OK",
                    Result: "Plan reactivated successfully"
                };
            }

            // Generate unique plan_id
            const plan_id = "PLAN_" + crypto.randomBytes(4).toString("hex");

            const result = await db.collection("subscription_plans").insertOne({
                plan_id: plan_id,
                plan_name: plan_name,
                duration_months: parseInt(duration_months),
                price: parseFloat(price),
                description: description,
                status: status !== undefined ? status : true,
                created_at: new Date()
            });

            if (result.acknowledged) {
                return {
                    Status: "OK",
                    Result: "Subscription plan added successfully",
                    plan_id: plan_id
                };
            } else {
                return {
                    Status: "Fail",
                    Result: "Unable to add subscription plan"
                };
            }

        } catch (error) {
            return {
                Status: "Fail",
                Result: error.message
            };
        }
    };

    // Read All Active Subscription Plans
    listPlans = async () => {
        try {
            const db = await connectDB();

            const plans = await db.collection("subscription_plans")
                .find({ status: true })
                .toArray();

            if (plans.length > 0) {
                return {
                    Status: "OK",
                    Result: plans
                };
            } else {
                return {
                    Status: "Fail",
                    Result: "No active subscription plans found"
                };
            }

        } catch (error) {
            return {
                Status: "Fail",
                Result: error.message
            };
        }
    };

    // Delete Plan = Make Inactive
    deletePlan = async (plan_id) => {
        try {
            const db = await connectDB();

            const existingPlan = await db.collection("subscription_plans").findOne({
                plan_id: plan_id
            });

            if (!existingPlan) {
                return {
                    Status: "Fail",
                    Result: "Plan not found"
                };
            }

            if (existingPlan.status === false) {
                return {
                    Status: "Fail",
                    Result: "Plan already inactive"
                };
            }

            const result = await db.collection("subscription_plans").updateOne(
                { plan_id: plan_id },
                {
                    $set: {
                        status: false
                    }
                }
            );

            if (result.modifiedCount > 0) {
                return {
                    Status: "OK",
                    Result: "Plan made inactive successfully"
                };
            } else {
                return {
                    Status: "Fail",
                    Result: "Unable to delete plan"
                };
            }

        } catch (error) {
            return {
                Status: "Fail",
                Result: error.message
            };
        }
    };
    activatePlan = async (plan_id) => {

    try {

        const db = await connectDB();

        const existingPlan = await db.collection("subscription_plans").findOne({
            plan_id: plan_id
        });

        if (!existingPlan) {
            return {
                Status: "Fail",
                Result: "Plan not found"
            };
        }

        if (existingPlan.status === true) {
            return {
                Status: "Fail",
                Result: "Plan already active"
            };
        }

        const result = await db.collection("subscription_plans").updateOne(
            { plan_id: plan_id },
            {
                $set: {
                    status: true
                }
            }
        );

        if (result.modifiedCount > 0) {
            return {
                Status: "OK",
                Result: "Plan activated successfully"
            };
        }

        return {
            Status: "Fail",
            Result: "Unable to activate plan"
        };

    } catch (error) {

        return {
            Status: "Fail",
            Result: error.message
        };

    }
};

    addCollectorSubscription = async (data) => {
        try {
            const db = await connectDB();

            const { collector_id, plan_id, start_date } = data;

            if (!collector_id || !plan_id) {
                return {
                    Status: "Fail",
                    Result: "collector_id and plan_id are required"
                };
            }

            // Check collector exists
            const collector = await db.collection("Collector").findOne({
                collector_id: collector_id
            });

            if (!collector) {
                return {
                    Status: "Fail",
                    Result: "Collector not found"
                };
            }

            // Check plan exists and active
            const plan = await db.collection("subscription_plans").findOne({
                plan_id: plan_id,
                status: true
            });

            if (!plan) {
                return {
                    Status: "Fail",
                    Result: "Active subscription plan not found"
                };
            }

            // Optional: prevent multiple active subscriptions for same collector
            const existingActiveSubscription = await db.collection("collector_subscription").findOne({
                collector_id: collector_id,
                subscription_status: "active"
            });

            if (existingActiveSubscription) {
                return {
                    Status: "Fail",
                    Result: "Collector already has an active subscription"
                };
            }

            const subscription_id = "SUB_" + crypto.randomBytes(4).toString("hex");

            const subscriptionStartDate = start_date ? new Date(start_date) : new Date();

            if (isNaN(subscriptionStartDate.getTime())) {
                return {
                    Status: "Fail",
                    Result: "Invalid start_date"
                };
            }

            const subscriptionEndDate = new Date(subscriptionStartDate);
            subscriptionEndDate.setMonth(subscriptionEndDate.getMonth() + parseInt(plan.duration_months));

            const today = new Date();
            const subscription_status = subscriptionEndDate >= today ? "active" : "expired";

            const result = await db.collection("collector_subscription").insertOne({
                subscription_id: subscription_id,
                collector_id: collector_id,
                plan_id: plan.plan_id,
                plan_name: plan.plan_name,
                price: parseFloat(plan.price),
                start_date: subscriptionStartDate,
                end_date: subscriptionEndDate,
                payment_method: "paid",
                subscription_status: subscription_status,
                created_at: new Date()
            });

            if (result.acknowledged) {
                return {
                    Status: "OK",
                    Result: "Collector subscription added successfully",
                    subscription_id: subscription_id
                };
            }

            return {
                Status: "Fail",
                Result: "Unable to add collector subscription"
            };

        } catch (error) {
            return {
                Status: "Fail",
                Result: error.message
            };
        }
    };
    listCollectorSubscriptionsByCollector = async (collector_id) => {
        try {
            const db = await connectDB();

            const subscriptions = await db.collection("collector_subscription")
                .find({ collector_id: collector_id })
                .toArray();

            if (subscriptions.length === 0) {
                return {
                    Status: "Fail",
                    Result: "No subscriptions found for this collector"
                };
            }

            const today = new Date();

            for (let i = 0; i < subscriptions.length; i++) {
                if (
                    subscriptions[i].subscription_status === "active" &&
                    new Date(subscriptions[i].end_date) < today
                ) {
                    await db.collection("collector_subscription").updateOne(
                        { subscription_id: subscriptions[i].subscription_id },
                        {
                            $set: {
                                subscription_status: "expired"
                            }
                        }
                    );

                    subscriptions[i].subscription_status = "expired";
                }
            }

            return {
                Status: "OK",
                Result: subscriptions
            };

        } catch (error) {
            return {
                Status: "Fail",
                Result: error.message
            };
        }
    };
}

module.exports = new SubscriptionPlanRepository();