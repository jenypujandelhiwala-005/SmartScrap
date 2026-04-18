const SellerStockRepository = require("../Repositories/SellerStockRepository");

class SellerStockController {
  // Insert stock
  saveRequest = async (req, res) => {
    try {
      const response = await SellerStockRepository.saveStock(req.body);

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
  };

  // View all stock
  listRequest = async (req, res) => {
    try {
      const response = await SellerStockRepository.listStock();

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
  };

  // View stock by seller
  listBySellerRequest = async (req, res) => {
    try {
      const { seller_id } = req.params;

      const response = await SellerStockRepository.listStockBySeller(seller_id);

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
  };

  // Seller dashboard summary
  sellerSummaryRequest = async (req, res) => {
    try {
      const { seller_id } = req.params;

      const response = await SellerStockRepository.getSellerSoldSummary(seller_id);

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
  };
}

module.exports = new SellerStockController();