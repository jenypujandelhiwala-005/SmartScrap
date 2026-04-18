const ScrapPriceRepository = require("../Repositories/ScrapPriceRepository");

class ScrapPriceController {
  saveRequest = async (req, res) => {
    const response = await ScrapPriceRepository.saveScrapPrice(req.body, req.file);

    if (response.Status === "OK") {
      return res.status(200).json(response);
    } else {
      return res.status(400).json(response);
    }
  };

  listRequest = async (req, res) => {
    const response = await ScrapPriceRepository.listScrapPrice();

    if (response.Status === "OK") {
      return res.status(200).json(response);
    } else {
      return res.status(400).json(response);
    }
  };

  updateRequest = async (req, res) => {
    const { price_id } = req.params;
    const response = await ScrapPriceRepository.updateScrapPrice(
      price_id,
      req.body,
      req.file
    );

    if (response.Status === "OK") {
      return res.status(200).json(response);
    } else {
      return res.status(400).json(response);
    }
  };
  listByCategoryRequest = async (req, res) => {
  const { category_id } = req.params;

  const response = await ScrapPriceRepository.listScrapPriceByCategory(category_id);

  if (response.Status === "OK") {
    return res.status(200).json(response);
  } else {
    return res.status(400).json(response);
  }
};
}

module.exports = new ScrapPriceController();