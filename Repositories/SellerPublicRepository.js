const { connectDB } = require("../dbConfig");
const crypto = require("crypto");

class SellerPublicRepository {
  // Create one public post from seller cart/stock
  createPublicPost = async (data) => {
    try {
      const db = await connectDB();

      const { seller_id, pickup_date, pickup_time, note } = data;

      if (!seller_id || !pickup_date || !pickup_time) {
        return {
          Status: "Fail",
          Result: "seller_id, pickup_date and pickup_time are required",
        };
      }

      const seller = await db.collection("sellers").findOne({ seller_id });

      if (!seller) {
        return {
          Status: "Fail",
          Result: "Seller not found",
        };
      }

      // get unsold/unpublished seller stock items
      const stockItems = await db
        .collection("seller_stock")
        .find({
          seller_id,
          $or: [
            { public_posted: { $exists: false } },
            { public_posted: false },
          ],
        })
        .sort({ added_date: -1 })
        .toArray();

      if (!stockItems || stockItems.length === 0) {
        return {
          Status: "Fail",
          Result: "No cart items found to publish",
        };
      }

      const post_id = "POST_" + crypto.randomBytes(4).toString("hex");

      const total_amount = stockItems.reduce(
        (sum, item) => sum + Number(item.estimated_price || 0),
        0
      );

      const total_weight = stockItems.reduce(
        (sum, item) => sum + Number(item.quantity || 0),
        0
      );

      const item_count = stockItems.length;

      const publicPostDoc = {
        post_id,
        seller_id,
        seller_name: seller.name || "",
        address: seller.address || "",
        latitude: seller.latitude || "",
        longitude: seller.longitude || "",
        pickup_date,
        pickup_time,
        note: note || "",
        total_amount,
        total_weight,
        item_count,
        status: "posted", // posted | booked | completed
        accepted_collector_id: "",
        created_at: new Date(),
        updated_at: new Date(),
      };

      const postInsert = await db
        .collection("seller_public_posts")
        .insertOne(publicPostDoc);

      if (!postInsert.acknowledged) {
        return {
          Status: "Fail",
          Result: "Unable to create public post",
        };
      }

      const publicItems = stockItems.map((item) => ({
        post_item_id: "PITEM_" + crypto.randomBytes(4).toString("hex"),
        post_id,
        stock_id: item.stock_id || "",
        seller_id: item.seller_id || "",
        category_id: item.category_id || "",
        category_name: item.category_name || "",
        category_image: item.category_image || null,
        sub_category_id: item.sub_category_id || "",
        sub_category_name: item.sub_category_name || "",
        sub_category_image: item.sub_category_image || null,
        quantity: Number(item.quantity || 0),
        unit: item.unit || "kg",
        admin_price_per_kg: Number(item.admin_price_per_kg || 0),
        seller_price_per_kg: Number(item.seller_price_per_kg || 0),
        estimated_price: Number(item.estimated_price || 0),
        img: item.img || null,
        created_at: new Date(),
      }));

      if (publicItems.length > 0) {
        await db.collection("seller_public_post_items").insertMany(publicItems);
      }

      // mark these seller stock items as published
      const stockIds = stockItems.map((item) => item.stock_id).filter(Boolean);

      if (stockIds.length > 0) {
        await db.collection("seller_stock").updateMany(
          { stock_id: { $in: stockIds } },
          {
            $set: {
              public_posted: true,
              post_id,
              public_posted_at: new Date(),
              updated_at: new Date(),
            },
          }
        );
      }

      return {
        Status: "OK",
        Result: "Public scrap post created successfully",
        Data: {
          post_id,
          seller_id,
          item_count,
          total_weight,
          total_amount,
          pickup_date,
          pickup_time,
          status: "posted",
        },
      };
    } catch (error) {
      return {
        Status: "Fail",
        Result: error.message,
      };
    }
  };

  // List all public posts for collector dashboard
  listPublicPosts = async () => {
    try {
      const db = await connectDB();

      const posts = await db
        .collection("seller_public_posts")
        .find({
          status: { $in: ["posted", "booked"] },
        })
        .sort({ created_at: -1 })
        .project({
          _id: 0,
          post_id: 1,
          seller_id: 1,
          seller_name: 1,
          address: 1,
          latitude: 1,
          longitude: 1,
          pickup_date: 1,
          pickup_time: 1,
          total_amount: 1,
          total_weight: 1,
          item_count: 1,
          status: 1,
          note: 1,
        })
        .toArray();

      return {
        Status: "OK",
        Result: posts,
      };
    } catch (error) {
      return {
        Status: "Fail",
        Result: error.message,
      };
    }
  };

  // Get one public post by post_id
  getPublicPostById = async (post_id) => {
    try {
      const db = await connectDB();

      const post = await db.collection("seller_public_posts").findOne(
        { post_id },
        {
          projection: {
            _id: 0,
            post_id: 1,
            seller_id: 1,
            seller_name: 1,
            address: 1,
            latitude: 1,
            longitude: 1,
            pickup_date: 1,
            pickup_time: 1,
            note: 1,
            total_amount: 1,
            total_weight: 1,
            item_count: 1,
            status: 1,
            accepted_collector_id: 1,
            created_at: 1,
          },
        }
      );

      if (!post) {
        return {
          Status: "Fail",
          Result: "Public post not found",
        };
      }

      return {
        Status: "OK",
        Result: post,
      };
    } catch (error) {
      return {
        Status: "Fail",
        Result: error.message,
      };
    }
  };

  // Get items of one public post for seller_details screen
  getPublicPostItems = async (post_id) => {
    try {
      const db = await connectDB();

      const items = await db
        .collection("seller_public_post_items")
        .find({ post_id })
        .sort({ created_at: -1 })
        .project({
          _id: 0,
          post_item_id: 1,
          post_id: 1,
          stock_id: 1,
          seller_id: 1,
          category_id: 1,
          category_name: 1,
          category_image: 1,
          sub_category_id: 1,
          sub_category_name: 1,
          sub_category_image: 1,
          quantity: 1,
          unit: 1,
          admin_price_per_kg: 1,
          seller_price_per_kg: 1,
          estimated_price: 1,
          img: 1,
        })
        .toArray();

      return {
        Status: "OK",
        Result: items,
      };
    } catch (error) {
      return {
        Status: "Fail",
        Result: error.message,
      };
    }
  };

  // List public posts by seller
  listPublicPostsBySeller = async (seller_id) => {
    try {
      const db = await connectDB();

      const posts = await db
        .collection("seller_public_posts")
        .find({ seller_id })
        .sort({ created_at: -1 })
        .project({
          _id: 0,
          post_id: 1,
          seller_id: 1,
          seller_name: 1,
          pickup_date: 1,
          pickup_time: 1,
          total_amount: 1,
          total_weight: 1,
          item_count: 1,
          status: 1,
          created_at: 1,
        })
        .toArray();

      return {
        Status: "OK",
        Result: posts,
      };
    } catch (error) {
      return {
        Status: "Fail",
        Result: error.message,
      };
    }
  };
}

module.exports = new SellerPublicRepository();