const SubscriptionPlanRepository = require("../Repositories/SubscriptionPlanRepository");

class SubscriptionPlanController {

    // Insert Plan
    saveRequest = async (req, res) => {
        const response = await SubscriptionPlanRepository.savePlan(req.body);

        if (response.Status === "OK") {
            return res.status(200).json(response);
        } else {
            return res.status(400).json(response);
        }
    };

    // Read All Active Plans
    listRequest = async (req, res) => {
        const response = await SubscriptionPlanRepository.listPlans();

        if (response.Status === "OK") {
            return res.status(200).json(response);
        } else {
            return res.status(400).json(response);
        }
    };

    // Delete Plan = Inactive
    deleteRequest = async (req, res) => {
        const { plan_id } = req.params;

        const response = await SubscriptionPlanRepository.deletePlan(plan_id);

        if (response.Status === "OK") {
            return res.status(200).json(response);
        } else {
            return res.status(400).json(response);
        }
    };
    activateRequest = async (req, res) => {

    const { plan_id } = req.params;

    const response = await SubscriptionPlanRepository.activatePlan(plan_id);

    if (response.Status === "OK") {
        return res.status(200).json(response);
    } else {
        return res.status(400).json(response);
    }

};
addCollectorSubscriptionRequest = async (req, res) => {
        const response = await SubscriptionPlanRepository.addCollectorSubscription(req.body);

        if (response.Status === "OK") {
            return res.status(200).json(response);
        } else {
            return res.status(400).json(response);
        }
    };
     // View collector-wise subscriptions
    listCollectorSubscriptionsByCollectorRequest = async (req, res) => {
        const { collector_id } = req.params;

        const response = await SubscriptionPlanRepository.listCollectorSubscriptionsByCollector(collector_id);

        if (response.Status === "OK") {
            return res.status(200).json(response);
        } else {
            return res.status(400).json(response);
        }
    };

}

module.exports = new SubscriptionPlanController();