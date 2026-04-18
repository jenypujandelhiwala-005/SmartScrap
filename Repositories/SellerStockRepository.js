const { connectDB } = require("../dbConfig");
const crypto = require("crypto");

class SellerStockRepository {
  // Insert seller sold scrap
  saveStock = async (data) => {
    try {
      const db = await connectDB();

      const {
        seller_id,
        category_id,
        sub_category_id,
        quantity,
        seller_price_per_kg,
        img,
      } = data;

      if (
        !seller_id ||
        !category_id ||
        !sub_category_id ||
        quantity === undefined ||
        seller_price_per_kg === undefined
      ) {
        return {
          Status: "Fail",
          Result:
            "seller_id, category_id, sub_category_id, quantity and seller_price_per_kg are required",
        };
      }

      if (isNaN(quantity) || Number(quantity) <= 0) {
        return {
          Status: "Fail",
          Result: "Valid quantity is required",
        };
      }

      if (isNaN(seller_price_per_kg) || Number(seller_price_per_kg) <= 0) {
        return {
          Status: "Fail",
          Result: "Valid seller price is required",
        };
      }

      // Check seller exists
      const seller = await db.collection("sellers").findOne({
        seller_id: seller_id,
      });

      if (!seller) {
        return {
          Status: "Fail",
          Result: "Seller not found",
        };
      }

      // Get subcategory details from ScrapPrice
      const scrapPrice = await db.collection("ScrapPrice").findOne({
        category_id: category_id,
        sub_category_id: sub_category_id,
      });

      if (!scrapPrice) {
        return {
          Status: "Fail",
          Result: "Subcategory price details not found",
        };
      }

      const qty = Number(quantity);
      const adminPricePerKg = Number(scrapPrice.price_per_kg || 0);
      const sellerPricePerKg = Number(seller_price_per_kg || 0);

      if (sellerPricePerKg < adminPricePerKg) {
        return {
          Status: "Fail",
          Result: `Seller price cannot be lower than admin price ₹${adminPricePerKg}/kg`,
        };
      }

      const estimatedPrice = qty * sellerPricePerKg;

      const stock_id = "STK_" + crypto.randomBytes(4).toString("hex");

      const result = await db.collection("seller_stock").insertOne({
        stock_id: stock_id,
        seller_id: seller_id,
        seller_name: seller.name || "",
        category_id: category_id,
        category_name: scrapPrice.category_name || "",
        category_image: scrapPrice.category_image || null,
        sub_category_id: sub_category_id,
        sub_category_name: scrapPrice.sub_category_name || "",
        sub_category_image: scrapPrice.sub_category_image || null,
        quantity: qty,
        unit: "kg",
        admin_price_per_kg: adminPricePerKg,
        seller_price_per_kg: sellerPricePerKg,
        estimated_price: estimatedPrice,
        img: img || null,
        added_date: new Date(),
      });

      if (result.acknowledged) {
        return {
          Status: "OK",
          Result: "Seller stock added successfully",
          stock_id: stock_id,
          Data: {
            seller_id,
            category_id,
            sub_category_id,
            quantity: qty,
            seller_price_per_kg: sellerPricePerKg,
            estimated_price: estimatedPrice,
          },
        };
      }

      return {
        Status: "Fail",
        Result: "Unable to add seller stock",
      };
    } catch (error) {
      return {
        Status: "Fail",
        Result: error.message,
      };
    }
  };

  // View all stock
  listStock = async () => {
    try {
      const db = await connectDB();

      const stocks = await db
        .collection("seller_stock")
        .find({})
        .sort({ added_date: -1 })
        .toArray();

      return {
        Status: "OK",
        Result: stocks,
      };
    } catch (error) {
      return {
        Status: "Fail",
        Result: error.message,
      };
    }
  };

  // View stock by seller_id
  listStockBySeller = async (seller_id) => {
    try {
      const db = await connectDB();

      const stocks = await db
        .collection("seller_stock")
        .find({
          seller_id: seller_id,
        })
        .sort({ added_date: -1 })
        .toArray();

      return {
        Status: "OK",
        Result: stocks,
      };
    } catch (error) {
      return {
        Status: "Fail",
        Result: error.message,
      };
    }
  };

  // Seller dashboard summary
  getSellerSoldSummary = async (seller_id) => {
    try {
      const db = await connectDB();

      const summary = await db
        .collection("seller_stock")
        .aggregate([
          {
            $match: {
              seller_id: seller_id,
            },
          },
          {
            $group: {
              _id: "$seller_id",
              total_scrap_sold: { $sum: "$quantity" },
              total_estimated_earnings: { $sum: "$estimated_price" },
              total_items: { $sum: 1 },
            },
          },
        ])
        .toArray();

      if (!summary || summary.length === 0) {
        return {
          Status: "OK",
          Result: {
            seller_id,
            total_scrap_sold: 0,
            total_estimated_earnings: 0,
            total_items: 0,
          },
        };
      }

      return {
        Status: "OK",
        Result: {
          seller_id,
          total_scrap_sold: Number(summary[0].total_scrap_sold || 0),
          total_estimated_earnings: Number(
            summary[0].total_estimated_earnings || 0
          ),
          total_items: Number(summary[0].total_items || 0),
        },
      };
    } catch (error) {
      return {
        Status: "Fail",
        Result: error.message,
      };
    }
  };
}

module.exports = new SellerStockRepository();