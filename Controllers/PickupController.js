const PickupRepository = require("../Repositories/PickupRepository");

const PickupController = {
  Addpickup: async (req, res) => {
    try {
      const response = await PickupRepository.Addpickup(req.body);

      if (response.Status === "OK") {
        return res.status(200).json(response);
      } else {
        return res.status(400).json(response);
      }
    } catch (error) {
      return res.status(500).json({
        Status: "Fail",
        Result: error.message,
      });
    }
  },

  savePickupRequest: async (req, res) => {
    try {
      const response = await PickupRepository.savePickupRequest(req.body);

      if (response.Status === "OK") {
        return res.status(200).json(response);
      } else {
        return res.status(400).json(response);
      }
    } catch (error) {
      return res.status(500).json({
        Status: "Fail",
        Result: error.message,
      });
    }
  },

  getPickupRequestStatus: async (req, res) => {
    try {
      const { post_id, collector_id } = req.params;

      const response = await PickupRepository.getPickupRequestStatus(
        post_id,
        collector_id
      );

      if (response.Status === "OK") {
        return res.status(200).json(response);
      } else {
        return res.status(400).json(response);
      }
    } catch (error) {
      return res.status(500).json({
        Status: "Fail",
        Result: error.message,
      });
    }
  },

  listRequestsByPost: async (req, res) => {
    try {
      const { post_id } = req.params;

      const response = await PickupRepository.listRequestsByPost(post_id);

      if (response.Status === "OK") {
        return res.status(200).json(response);
      } else {
        return res.status(400).json(response);
      }
    } catch (error) {
      return res.status(500).json({
        Status: "Fail",
        Result: error.message,
      });
    }
  },

  acceptPickupRequest: async (req, res) => {
    try {
      const { request_id } = req.params;

      const response = await PickupRepository.acceptPickupRequest(request_id);

      if (response.Status === "OK") {
        return res.status(200).json(response);
      } else {
        return res.status(400).json(response);
      }
    } catch (error) {
      return res.status(500).json({
        Status: "Fail",
        Result: error.message,
      });
    }
  },

  listRequestsByCollector: async (req, res) => {
    try {
      const { collector_id } = req.params;

      const response = await PickupRepository.listRequestsByCollector(
        collector_id
      );

      if (response.Status === "OK") {
        return res.status(200).json(response);
      } else {
        return res.status(400).json(response);
      }
    } catch (error) {
      return res.status(500).json({
        Status: "Fail",
        Result: error.message,
      });
    }
  },

  rejectPickupRequest: async (req, res) => {
    try {
      const { request_id } = req.params;

      const response = await PickupRepository.rejectPickupRequest(request_id);

      if (response.Status === "OK") {
        return res.status(200).json(response);
      } else {
        return res.status(400).json(response);
      }
    } catch (error) {
      return res.status(500).json({
        Status: "Fail",
        Result: error.message,
      });
    }
  },

  markSellerRequestsAsRead: async (req, res) => {
    try {
      const { seller_id } = req.params;

      const response = await PickupRepository.markSellerRequestsAsRead(
        seller_id
      );

      if (response.Status === "OK") {
        return res.status(200).json(response);
      } else {
        return res.status(400).json(response);
      }
    } catch (error) {
      return res.status(500).json({
        Status: "Fail",
        Result: error.message,
      });
    }
  },

  listRequestsBySeller: async (req, res) => {
    try {
      const { seller_id } = req.params;

      const response = await PickupRepository.listRequestsBySeller(seller_id);

      if (response.Status === "OK") {
        return res.status(200).json(response);
      } else {
        return res.status(400).json(response);
      }
    } catch (error) {
      return res.status(500).json({
        Status: "Fail",
        Result: error.message,
      });
    }
  },

  markCollectorRequestsAsSeen: async (req, res) => {
    try {
      const { collector_id } = req.params;

      const response = await PickupRepository.markCollectorRequestsAsSeen(
        collector_id
      );

      if (response.Status === "OK") {
        return res.status(200).json(response);
      } else {
        return res.status(400).json(response);
      }
    } catch (error) {
      return res.status(500).json({
        Status: "Fail",
        Result: error.message,
      });
    }
  },

  getCollectorUnseenDecisionCount: async (req, res) => {
    try {
      const { collector_id } = req.params;

      const response = await PickupRepository.getCollectorUnseenDecisionCount(
        collector_id
      );

      if (response.Status === "OK") {
        return res.status(200).json(response);
      } else {
        return res.status(400).json(response);
      }
    } catch (error) {
      return res.status(500).json({
        Status: "Fail",
        Result: error.message,
      });
    }
  },

  // new direct pickup flow methods
  getSellerPickupRequests: async (req, res) => {
    try {
      const { seller_id } = req.params;

      const response = await PickupRepository.getSellerPickupRequests(seller_id);

      if (response.Status === "OK") {
        return res.status(200).json(response);
      } else {
        return res.status(400).json(response);
      }
    } catch (error) {
      return res.status(500).json({
        Status: "Fail",
        Result: error.message,
      });
    }
  },

  getCollectorPickupRequests: async (req, res) => {
    try {
      const { collector_id } = req.params;

      const response = await PickupRepository.getCollectorPickupRequests(
        collector_id
      );

      if (response.Status === "OK") {
        return res.status(200).json(response);
      } else {
        return res.status(400).json(response);
      }
    } catch (error) {
      return res.status(500).json({
        Status: "Fail",
        Result: error.message,
      });
    }
  },

  acceptDirectPickupRequest: async (req, res) => {
    try {
      const { pickup_id } = req.params;

      const response = await PickupRepository.acceptDirectPickupRequest(
        pickup_id
      );

      if (response.Status === "OK") {
        return res.status(200).json(response);
      } else {
        return res.status(400).json(response);
      }
    } catch (error) {
      return res.status(500).json({
        Status: "Fail",
        Result: error.message,
      });
    }
  },

  rejectDirectPickupRequest: async (req, res) => {
    try {
      const { pickup_id } = req.params;

      const response = await PickupRepository.rejectDirectPickupRequest(
        pickup_id
      );

      if (response.Status === "OK") {
        return res.status(200).json(response);
      } else {
        return res.status(400).json(response);
      }
    } catch (error) {
      return res.status(500).json({
        Status: "Fail",
        Result: error.message,
      });
    }
  },
  getCollectorAcceptedPickups: async (req, res) => {
  try {
    const { collector_id } = req.params;

    const response = await PickupRepository.getCollectorAcceptedPickups(
      collector_id
    );

    if (response.Status === "OK") {
      return res.status(200).json(response);
    } else {
      return res.status(400).json(response);
    }
  } catch (error) {
    return res.status(500).json({
      Status: "Fail",
      Result: error.message,
    });
  }
},
completePickupByCollector: async (req, res) => {
  try {
    const { pickup_id } = req.params;

    const response = await PickupRepository.completePickupByCollector(
      pickup_id,
      req.body
    );

    if (response.Status === "OK") {
      return res.status(200).json(response);
    } else {
      return res.status(400).json(response);
    }
  } catch (error) {
    return res.status(500).json({
      Status: "Fail",
      Result: error.message,
    });
  }
},
};

module.exports = PickupController;