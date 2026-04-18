const CategoryRepository = require("../Repositories/CategoryRepository");

class CategoryController {
  saveRequest = async (req, res) => {
    const response = await CategoryRepository.saveCategory(req.body, req.file);

    if (response.Status === "OK") {
      return res.status(200).json(response);
    } else {
      return res.status(400).json(response);
    }
  };

  listRequest = async (req, res) => {
    const response = await CategoryRepository.listCategory();

    if (response.Status === "OK") {
      return res.status(200).json(response);
    } else {
      return res.status(400).json(response);
    }
  };

  deleteRequest = async (req, res) => {
    const { categoryid } = req.params;

    const response = await CategoryRepository.deleteCategory(categoryid);

    if (response.Status === "OK") {
      return res.status(200).json(response);
    } else {
      return res.status(400).json(response);
    }
  };
}

module.exports = new CategoryController();