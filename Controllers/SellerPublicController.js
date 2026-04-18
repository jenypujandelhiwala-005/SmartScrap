const SellerPublicRepository = require("../Repositories/SellerPublicRepository");

class SellerPublicController {
  // seller clicks Sell Scrap
  createPublicPostRequest = async (req, res) => {
    try {
      const response = await SellerPublicRepository.createPublicPost(req.body);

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

  // collector dashboard
  listPublicPostsRequest = async (req, res) => {
    try {
      const response = await SellerPublicRepository.listPublicPosts();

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

  // seller_details header/main info
  getPublicPostByIdRequest = async (req, res) => {
    try {
      const { post_id } = req.params;

      const response = await SellerPublicRepository.getPublicPostById(post_id);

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

  // seller_details item list
  getPublicPostItemsRequest = async (req, res) => {
    try {
      const { post_id } = req.params;

      const response = await SellerPublicRepository.getPublicPostItems(post_id);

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

  // seller side list of own public posts
  listPublicPostsBySellerRequest = async (req, res) => {
    try {
      const { seller_id } = req.params;

      const response =
        await SellerPublicRepository.listPublicPostsBySeller(seller_id);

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

module.exports = new SellerPublicController();