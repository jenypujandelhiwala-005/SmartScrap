const { connectDB } = require("../dbConfig");

class ScrapPriceRepository {
  saveScrapPrice = async (data, file) => {
    try {
      const db = await connectDB();

      const { category_id, sub_category_name, price_per_kg } = data;

      if (!category_id || !sub_category_name || price_per_kg === undefined) {
        return {
          Status: "Fail",
          Result: "All fields are required",
        };
      }

      const existCategory = await db.collection("Category").findOne({
        categoryid: category_id,
        is_active: true,
      });

      if (!existCategory) {
        return {
          Status: "Fail",
          Result: "Category not found or inactive",
        };
      }

      if (isNaN(price_per_kg) || Number(price_per_kg) < 0) {
        return {
          Status: "Fail",
          Result: "Valid price_per_kg is required",
        };
      }

      const price_id = "PRICE" + Date.now();
      const sub_category_id = "SUB" + Date.now();

      let sub_category_image = null;
      if (file) {
        sub_category_image = `/uploads/subcategories/${file.filename}`;
      }

      const result = await db.collection("ScrapPrice").insertOne({
        price_id,
        category_id,
        category_name: existCategory.category_name,
        category_image: existCategory.image || null,

        sub_category_id,
        sub_category_name,
        sub_category_image,

        price_per_kg: Number(price_per_kg),
        updated_at: new Date(),
        created_at: new Date(),
      });

      if (result.acknowledged) {
        return {
          Status: "OK",
          Result: "Scrap price added successfully",
        };
      }

      return {
        Status: "Fail",
        Result: "Insert failed",
      };
    } catch (error) {
      return {
        Status: "Fail",
        Result: error.message,
      };
    }
  };

  listScrapPrice = async () => {
    try {
      const db = await connectDB();

      const prices = await db.collection("ScrapPrice")
        .find({})
        .sort({ updated_at: -1 })
        .toArray();

      return {
        Status: "OK",
        Result: prices,
      };
    } catch (error) {
      return {
        Status: "Fail",
        Result: error.message,
      };
    }
  };

  updateScrapPrice = async (price_id, data, file) => {
    try {
      const db = await connectDB();

      const {
        category_id,
        sub_category_id,
        sub_category_name,
        price_per_kg,
      } = data;

      const existPrice = await db.collection("ScrapPrice").findOne({
        price_id: price_id,
      });

      if (!existPrice) {
        return {
          Status: "Fail",
          Result: "Scrap price not found",
        };
      }

      let updateFields = {
        updated_at: new Date(),
      };

      if (category_id) {
        const existCategory = await db.collection("Category").findOne({
          categoryid: category_id,
          is_active: true,
        });

        if (!existCategory) {
          return {
            Status: "Fail",
            Result: "Category not found or inactive",
          };
        }

        updateFields.category_id = category_id;
        updateFields.category_name = existCategory.category_name;
        updateFields.category_image = existCategory.image || null;
      }

      if (sub_category_id) {
        updateFields.sub_category_id = sub_category_id;
      }

      if (sub_category_name) {
        updateFields.sub_category_name = sub_category_name;
      }

      if (price_per_kg !== undefined) {
        if (isNaN(price_per_kg) || Number(price_per_kg) < 0) {
          return {
            Status: "Fail",
            Result: "Valid price_per_kg is required",
          };
        }

        updateFields.price_per_kg = Number(price_per_kg);
      }

      if (file) {
        updateFields.sub_category_image = `/uploads/subcategories/${file.filename}`;
      }

      const result = await db.collection("ScrapPrice").updateOne(
        { price_id: price_id },
        { $set: updateFields }
      );

      if (result.modifiedCount > 0) {
        return {
          Status: "OK",
          Result: "Scrap price updated successfully",
        };
      } else {
        return {
          Status: "OK",
          Result: "No changes made",
        };
      }
    } catch (error) {
      return {
        Status: "Fail",
        Result: error.message,
      };
    }
  };
  listScrapPriceByCategory = async (category_id) => {
  try {
    const db = await connectDB();

    const prices = await db.collection("ScrapPrice")
      .find({ category_id: category_id })
      .sort({ updated_at: -1 })
      .toArray();

    return {
      Status: "OK",
      Result: prices,
    };
  } catch (error) {
    return {
      Status: "Fail",
      Result: error.message,
    };
  }
};
}

module.exports = new ScrapPriceRepository();