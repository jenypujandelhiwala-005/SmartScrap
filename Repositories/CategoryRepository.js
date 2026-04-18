const { connectDB } = require("../dbConfig");

class CategoryRepository {
  saveCategory = async (data, file) => {
    try {
      const db = await connectDB();

      const { category_name, description } = data;

      if (!category_name || !description) {
        return {
          Status: "Fail",
          Result: "All fields are required",
        };
      }

      const existCategory = await db.collection("Category").findOne({
        category_name: category_name,
      });

      let image = null;

      if (file) {
        image = `/uploads/categories/${file.filename}`;
      }

      // Category exists but inactive
      if (existCategory && existCategory.is_active === false) {
        await db.collection("Category").updateOne(
          { category_name: category_name },
          {
            $set: {
              is_active: true,
              description: description,
              ...(image && { image: image }),
              updated_at: new Date(),
            },
          }
        );

        return {
          Status: "OK",
          Result: "Category reactivated successfully",
        };
      }

      // Category already active
      if (existCategory && existCategory.is_active === true) {
        return {
          Status: "Fail",
          Result: "Category already exists",
        };
      }

      // New category
      const categoryid = "CAT" + Date.now();

      const result = await db.collection("Category").insertOne({
        categoryid: categoryid,
        category_name: category_name,
        description: description,
        image: image,
        is_active: true,
        created_at: new Date(),
        updated_at: new Date(),
      });

      if (result.acknowledged) {
        return {
          Status: "OK",
          Result: "Category added successfully",
        };
      } else {
        return {
          Status: "Fail",
          Result: "Category insert failed",
        };
      }
    } catch (error) {
      return {
        Status: "Fail",
        Result: error.message,
      };
    }
  };

  listCategory = async () => {
    try {
      const db = await connectDB();

      const categories = await db.collection("Category")
        .find({})
        .sort({ created_at: -1 })
        .toArray();

      return {
        Status: "OK",
        Result: categories,
      };
    } catch (error) {
      return {
        Status: "Fail",
        Result: error.message,
      };
    }
  };

  deleteCategory = async (categoryid) => {
    try {
      const db = await connectDB();

      const existCategory = await db.collection("Category").findOne({
        categoryid: categoryid,
      });

      if (!existCategory) {
        return {
          Status: "Fail",
          Result: "Category not found",
        };
      }

      const result = await db.collection("Category").updateOne(
        { categoryid: categoryid },
        {
          $set: {
            is_active: false,
            updated_at: new Date(),
          },
        }
      );

      if (result.modifiedCount > 0) {
        return {
          Status: "OK",
          Result: "Category deleted (inactivated)",
        };
      } else {
        return {
          Status: "Fail",
          Result: "Delete failed",
        };
      }
    } catch (error) {
      return {
        Status: "Fail",
        Result: error.message,
      };
    }
  };
}

module.exports = new CategoryRepository();