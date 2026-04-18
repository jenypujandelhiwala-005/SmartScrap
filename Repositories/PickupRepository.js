const { connectDB } = require("../dbConfig");
const nodemailer = require("nodemailer");

const PickupRepository = {
  // Existing final pickup create method
  // Addpickup: async (data) => {
  //   try {
  //     const db = await connectDB();

  //     const {
  //       seller_id,
  //       collector_id,
  //       address,
  //       latitude,
  //       longitude,
  //       contact_no,
  //       pickupdate,
  //       items,
  //     } = data;

  //     const pickup_id = "PCK" + Date.now();

  //     await db.collection("pickup_scrap").insertOne({
  //       pickup_id,
  //       seller_id,
  //       collector_id,
  //       address,
  //       latitude,
  //       longitude,
  //       contact_no,
  //       pickupdate,
  //       created_at: new Date(),
  //     });

  //     const pickupItems = (items || []).map((item) => ({
  //       pickup_id,
  //       category_id: item.category_id,
  //       subcategory_id: item.subcategory_id,
  //       price: Number(item.price || 0),
  //       approx_weight: Number(item.approx_weight || 0),
  //       total_amount:
  //         Number(item.price || 0) * Number(item.approx_weight || 0),
  //     }));

  //     if (pickupItems.length > 0) {
  //       await db.collection("pickup_items").insertMany(pickupItems);
  //     }

  //     return {
  //       Status: "OK",
  //       Message: "Pickup Created Successfully",
  //     };
  //   } catch (error) {
  //     return {
  //       Status: "Fail",
  //       Result: error.message,
  //     };
  //   }
  // },
  //  Addpickup: async (data) => {
  //   try {
  //     const db = await connectDB();

  //     const {
  //       seller_id,
  //       collector_id,
  //       address,
  //       latitude,
  //       longitude,
  //       contact_no,
  //       pickupdate,
  //       pickup_time,
  //       items,
  //     } = data;

  //     if (!seller_id || !collector_id || !pickupdate) {
  //       return {
  //         Status: "Fail",
  //         Result: "seller_id, collector_id and pickupdate are required",
  //       };
  //     }

  //     const validItems = (items || []).filter(
  //       (item) =>
  //         item &&
  //         item.category_id &&
  //         item.subcategory_id &&
  //         Number(item.approx_weight || 0) > 0
  //     );

  //     if (validItems.length === 0) {
  //       return {
  //         Status: "Fail",
  //         Result: "At least one valid item is required",
  //       };
  //     }

  //     const pickup_id = "PCK" + Date.now();

  //     const total_amount = validItems.reduce((sum, item) => {
  //       return (
  //         sum +
  //         Number(item.price || 0) * Number(item.approx_weight || 0)
  //       );
  //     }, 0);

  //     await db.collection("pickup_scrap").insertOne({
  //       pickup_id,
  //       seller_id,
  //       collector_id,
  //       address: address || "",
  //       latitude: latitude || "",
  //       longitude: longitude || "",
  //       contact_no: contact_no || "",
  //       pickupdate,
  //       pickup_time: pickup_time || "",
  //       total_amount,
  //       status: "pending",
  //       seller_seen: true,
  //       collector_seen: false,
  //       created_at: new Date(),
  //       updated_at: new Date(),
  //     });
  //     const pickupItems = validItems.map((item) => ({
  //       pickup_id,
  //       category_id: item.category_id || "",
  //       subcategory_id: item.subcategory_id || "",
  //       category_name: item.category_name || "",
  //       subcategory_name: item.subcategory_name || "",
  //       price: Number(item.price || 0),
  //       approx_weight: Number(item.approx_weight || 0),
  //       total_amount:
  //         Number(item.price || 0) * Number(item.approx_weight || 0),
  //       created_at: new Date(),
  //     }));

  //     await db.collection("pickup_items").insertMany(pickupItems);

  //     return {
  //       Status: "OK",
  //       Result: {
  //         pickup_id,
  //         total_amount,
  //         status: "pending",
  //       },
  //       Message: "Pickup Request Sent Successfully",
  //     };
  //   } catch (error) {
  //     return {
  //       Status: "Fail",
  //       Result: error.message,
  //     };
  //   }
  // },

  Addpickup: async (data) => {
  try {
    const db = await connectDB();

    const {
      seller_id,
      collector_id,
      address,
      latitude,
      longitude,
      contact_no,
      pickupdate,
      pickup_time,
      items,
    } = data;

    if (!seller_id || !collector_id || !pickupdate) {
      return {
        Status: "Fail",
        Result: "seller_id, collector_id and pickupdate are required",
      };
    }

    const validItems = (items || []).filter(
      (item) =>
        item &&
        item.category_id &&
        item.subcategory_id &&
        Number(item.approx_weight || 0) > 0
    );

    if (validItems.length === 0) {
      return {
        Status: "Fail",
        Result: "At least one valid item is required",
      };
    }

    const pickup_id = "PCK" + Date.now();

    const total_amount = validItems.reduce((sum, item) => {
      return sum + Number(item.price || 0) * Number(item.approx_weight || 0);
    }, 0);

    await db.collection("pickup_scrap").insertOne({
      pickup_id,
      seller_id,
      collector_id,
      address: address || "",
      latitude: latitude || "",
      longitude: longitude || "",
      contact_no: contact_no || "",
      pickupdate,
      pickup_time: pickup_time || "",
      total_amount,
      status: "pending",
      seller_seen: true,
      collector_seen: false,
      pickup_source: "direct", // ✅ added
      created_at: new Date(),
      updated_at: new Date(),
    });

    const pickupItems = validItems.map((item) => ({
      pickup_id,
      category_id: item.category_id || "",
      subcategory_id: item.subcategory_id || "",
      category_name: item.category_name || "",
      subcategory_name: item.subcategory_name || "",
      price: Number(item.price || 0),
      approx_weight: Number(item.approx_weight || 0),
      total_amount:
        Number(item.price || 0) * Number(item.approx_weight || 0),
      created_at: new Date(),
    }));

    await db.collection("pickup_items").insertMany(pickupItems);

    return {
      Status: "OK",
      Result: {
        pickup_id,
        total_amount,
        status: "pending",
      },
      Message: "Pickup Request Sent Successfully",
    };
  } catch (error) {
    return {
      Status: "Fail",
      Result: error.message,
    };
  }
},
  // collector sends request for published post
  savePickupRequest: async (data) => {
    try {
      const db = await connectDB();
      const { post_id, seller_id, collector_id } = data;

      if (!post_id || !seller_id || !collector_id) {
        return {
          Status: "Fail",
          Result: "post_id, seller_id and collector_id are required",
        };
      }

      // only block if already pending or accepted
      const existingRequest = await db.collection("pickup_requests").findOne({
        post_id,
        collector_id,
        request_status: { $in: ["pending", "accepted"] },
      });

      if (existingRequest) {
        return {
          Status: "Fail",
          Result: `Request already exists with status ${existingRequest.request_status}`,
        };
      }

      const publicPost = await db.collection("seller_public_posts").findOne({
        post_id,
      });

      if (!publicPost) {
        return {
          Status: "Fail",
          Result: "Public scrap post not found",
        };
      }

      if (String(publicPost.status || "").toLowerCase() === "booked") {
        return {
          Status: "Fail",
          Result: "This scrap post is already booked",
        };
      }

      if (String(publicPost.status || "").toLowerCase() === "completed") {
        return {
          Status: "Fail",
          Result: "This scrap post is already completed",
        };
      }

      const request_id = "REQ" + Date.now();

      await db.collection("pickup_requests").insertOne({
        request_id,
        post_id,
        seller_id,
        collector_id,
        request_status: "pending",
        status: "pending",
        collector_seen: true,
        is_read: false,
        created_at: new Date(),
        updated_at: new Date(),
      });

      return {
        Status: "OK",
        Result: {
          request_id,
          request_status: "pending",
          status: "pending",
          collector_seen: true,
        },
      };
    } catch (error) {
      return {
        Status: "Fail",
        Result: error.message,
      };
    }
  },

  // get status of one collector request for one post
  getPickupRequestStatus: async (post_id, collector_id) => {
    try {
      const db = await connectDB();

      if (!post_id || !collector_id) {
        return {
          Status: "Fail",
          Result: "post_id and collector_id are required",
        };
      }

      const request = await db.collection("pickup_requests").findOne(
        { post_id, collector_id },
        {
          projection: {
            _id: 0,
            request_id: 1,
            post_id: 1,
            seller_id: 1,
            collector_id: 1,
            request_status: 1,
            collector_seen: 1,
            created_at: 1,
            updated_at: 1,
          },
        }
      );

      if (!request) {
        return {
          Status: "Fail",
          Result: "No request found",
        };
      }

      return {
        Status: "OK",
        Result: {
          ...request,
          status: request.request_status || "",
        },
      };
    } catch (error) {
      return {
        Status: "Fail",
        Result: error.message,
      };
    }
  },

  // seller sees requests for one post
  listRequestsByPost: async (post_id) => {
    try {
      const db = await connectDB();

      const requests = await db
        .collection("pickup_requests")
        .find(
          { post_id },
          {
            projection: {
              _id: 0,
              request_id: 1,
              post_id: 1,
              seller_id: 1,
              collector_id: 1,
              request_status: 1,
              collector_seen: 1,
              created_at: 1,
              updated_at: 1,
            },
          }
        )
        .sort({ created_at: -1 })
        .toArray();

      const formattedRequests = requests.map((item) => ({
        ...item,
        status: item.request_status || "",
      }));

      return {
        Status: "OK",
        Result: formattedRequests,
      };
    } catch (error) {
      return {
        Status: "Fail",
        Result: error.message,
      };
    }
  },

  // list all requests by collector
  listRequestsByCollector: async (collector_id) => {
    try {
      const db = await connectDB();

      const requests = await db
        .collection("pickup_requests")
        .aggregate([
          {
            $match: { collector_id },
          },
          {
            $lookup: {
              from: "seller_public_posts",
              localField: "post_id",
              foreignField: "post_id",
              as: "postDetails",
            },
          },
          {
            $unwind: {
              path: "$postDetails",
              preserveNullAndEmptyArrays: true,
            },
          },
          {
            $lookup: {
              from: "seller_public_post_items",
              localField: "post_id",
              foreignField: "post_id",
              as: "postItems",
            },
          },
          {
            $project: {
              _id: 0,
              request_id: 1,
              post_id: 1,
              seller_id: 1,
              collector_id: 1,
              request_status: 1,
              status: "$request_status",
              collector_seen: 1,
              created_at: 1,
              updated_at: 1,
              seller_name: "$postDetails.seller_name",
              address: "$postDetails.address",
              latitude: "$postDetails.latitude",
              longitude: "$postDetails.longitude",
              pickup_date: "$postDetails.pickup_date",
              pickup_time: "$postDetails.pickup_time",
              total_amount: "$postDetails.total_amount",
              item_count: {
                $cond: [
                  { $gt: [{ $size: "$postItems" }, 0] },
                  { $size: "$postItems" },
                  { $ifNull: ["$postDetails.item_count", 0] },
                ],
              },
              items: "$postItems",
              post_status: "$postDetails.status",
            },
          },
          {
            $sort: { created_at: -1 },
          },
        ])
        .toArray();

      return {
        Status: "OK",
        Result: requests,
      };
    } catch (error) {
      return {
        Status: "Fail",
        Result: error.message,
      };
    }
  },

  // reject one collector request
  rejectPickupRequest: async (request_id) => {
    try {
      const db = await connectDB();

      const request = await db.collection("pickup_requests").findOne({
        request_id,
      });

      if (!request) {
        return {
          Status: "Fail",
          Result: "Request not found",
        };
      }

      if (request.request_status !== "pending") {
        return {
          Status: "Fail",
          Result: "Only pending request can be rejected",
        };
      }

      await db.collection("pickup_requests").updateOne(
        { request_id },
        {
          $set: {
            request_status: "rejected",
            status: "rejected",
            collector_seen: false,
            updated_at: new Date(),
          },
        }
      );

      return {
        Status: "OK",
        Result: "Request rejected successfully",
      };
    } catch (error) {
      return {
        Status: "Fail",
        Result: error.message,
      };
    }
  },

  // list all requests for seller
  listRequestsBySeller: async (seller_id) => {
    try {
      const db = await connectDB();

      const requests = await db
        .collection("pickup_requests")
        .aggregate([
          {
            $match: { seller_id },
          },
          {
            $lookup: {
              from: "seller_public_posts",
              localField: "post_id",
              foreignField: "post_id",
              as: "postDetails",
            },
          },
          {
            $unwind: {
              path: "$postDetails",
              preserveNullAndEmptyArrays: true,
            },
          },
          {
            $lookup: {
              from: "Collector",
              localField: "collector_id",
              foreignField: "collector_id",
              as: "collectorDetails",
            },
          },
          {
            $unwind: {
              path: "$collectorDetails",
              preserveNullAndEmptyArrays: true,
            },
          },
          {
            $lookup: {
              from: "seller_public_post_items",
              localField: "post_id",
              foreignField: "post_id",
              as: "postItems",
            },
          },
          {
            $addFields: {
              scrap_names: {
                $reduce: {
                  input: {
                    $setUnion: [
                      [],
                      {
                        $map: {
                          input: "$postItems",
                          as: "item",
                          in: "$$item.sub_category_name",
                        },
                      },
                    ],
                  },
                  initialValue: "",
                  in: {
                    $cond: [
                      { $eq: ["$$value", ""] },
                      "$$this",
                      { $concat: ["$$value", ", ", "$$this"] },
                    ],
                  },
                },
              },
            },
          },
          {
            $project: {
              _id: 0,
              request_id: 1,
              post_id: 1,
              seller_id: 1,
              collector_id: 1,
              request_status: 1,
              status: "$request_status",
              collector_seen: 1,
              is_read: 1,
              created_at: 1,
              updated_at: 1,
              collector_name: "$collectorDetails.name",
              collector_phone: "$collectorDetails.phone",
              collector_email: "$collectorDetails.email",
              collector_address: "$collectorDetails.address",
              collector_latitude: "$collectorDetails.latitude",
              collector_longitude: "$collectorDetails.longitude",
              seller_name: "$postDetails.seller_name",
              address: "$postDetails.address",
              latitude: "$postDetails.latitude",
              longitude: "$postDetails.longitude",
              pickup_date: "$postDetails.pickup_date",
              pickup_time: "$postDetails.pickup_time",
              total_amount: "$postDetails.total_amount",
              item_count: "$postDetails.item_count",
              post_status: "$postDetails.status",
              scrap_names: 1,
            },
          },
          {
            $sort: { created_at: -1 },
          },
        ])
        .toArray();

      return {
        Status: "OK",
        Result: requests,
      };
    } catch (error) {
      return {
        Status: "Fail",
        Result: error.message,
      };
    }
  },

  markSellerRequestsAsRead: async (seller_id) => {
    try {
      const db = await connectDB();

      if (!seller_id) {
        return {
          Status: "Fail",
          Result: "seller_id is required",
        };
      }

      await db.collection("pickup_requests").updateMany(
        {
          seller_id,
          is_read: false,
        },
        {
          $set: {
            is_read: true,
            updated_at: new Date(),
          },
        }
      );

      return {
        Status: "OK",
        Result: "Requests marked as read",
      };
    } catch (error) {
      return {
        Status: "Fail",
        Result: error.message,
      };
    }
  },

  // collector opens request screen, so accepted/rejected notifications become seen
  markCollectorRequestsAsSeen: async (collector_id) => {
    try {
      const db = await connectDB();

      if (!collector_id) {
        return {
          Status: "Fail",
          Result: "collector_id is required",
        };
      }

      await db.collection("pickup_requests").updateMany(
        {
          collector_id,
          request_status: { $in: ["accepted", "rejected"] },
          collector_seen: false,
        },
        {
          $set: {
            collector_seen: true,
            updated_at: new Date(),
          },
        }
      );

      return {
        Status: "OK",
        Result: "Collector request updates marked as seen",
      };
    } catch (error) {
      return {
        Status: "Fail",
        Result: error.message,
      };
    }
  },

  // collector unseen accepted + rejected count
  getCollectorUnseenDecisionCount: async (collector_id) => {
    try {
      const db = await connectDB();

      if (!collector_id) {
        return {
          Status: "Fail",
          Result: "collector_id is required",
        };
      }

      const count = await db.collection("pickup_requests").countDocuments({
        collector_id,
        request_status: { $in: ["accepted", "rejected"] },
        collector_seen: false,
      });

      return {
        Status: "OK",
        Result: {
          count,
        },
      };
    } catch (error) {
      return {
        Status: "Fail",
        Result: error.message,
      };
    }
  },

  // accept request and create final pickup
  acceptPickupRequest: async (request_id) => {
    try {
      const db = await connectDB();

      const request = await db.collection("pickup_requests").findOne({
        request_id,
      });

      if (!request) {
        return {
          Status: "Fail",
          Result: "Request not found",
        };
      }

      if (request.request_status !== "pending") {
        return {
          Status: "Fail",
          Result: "Only pending request can be accepted",
        };
      }

      const publicPost = await db.collection("seller_public_posts").findOne({
        post_id: request.post_id,
      });

      if (!publicPost) {
        return {
          Status: "Fail",
          Result: "Public post not found",
        };
      }

      if (String(publicPost.status || "").toLowerCase() === "booked") {
        return {
          Status: "Fail",
          Result: "This post is already booked",
        };
      }

      if (String(publicPost.status || "").toLowerCase() === "completed") {
        return {
          Status: "Fail",
          Result: "This post is already completed",
        };
      }

      const collector = await db.collection("Collector").findOne({
        collector_id: request.collector_id,
      });

      // accept selected request
      await db.collection("pickup_requests").updateOne(
        { request_id },
        {
          $set: {
            request_status: "accepted",
            status: "accepted",
            collector_seen: false,
            updated_at: new Date(),
          },
        }
      );

      // reject all other pending requests for same post
      await db.collection("pickup_requests").updateMany(
        {
          post_id: request.post_id,
          request_id: { $ne: request_id },
          request_status: "pending",
        },
        {
          $set: {
            request_status: "rejected",
            status: "rejected",
            collector_seen: false,
            updated_at: new Date(),
          },
        }
      );

      // mark post booked
      await db.collection("seller_public_posts").updateOne(
        { post_id: request.post_id },
        {
          $set: {
            status: "booked",
            accepted_collector_id: request.collector_id,
            updated_at: new Date(),
          },
        }
      );

      // create final pickup master
      const pickup_id = "PCK" + Date.now();

      await db.collection("pickup_scrap").insertOne({
  pickup_id,
  request_id: request.request_id,
  post_id: request.post_id,
  seller_id: request.seller_id,
  collector_id: request.collector_id,
  address: collector?.address || publicPost.address || "",
  latitude: collector?.latitude || "",
  longitude: collector?.longitude || "",
  contact_no: collector?.phone || "",
  pickupdate: publicPost.pickup_date || "",
  pickup_time: publicPost.pickup_time || "",
  total_amount: Number(publicPost.total_amount || 0),
  status: "scheduled",
  pickup_source: "public_request", // ✅ added
  created_at: new Date(),
  updated_at: new Date(),
});

      // create final pickup items
      const postItems = await db
        .collection("seller_public_post_items")
        .find({ post_id: request.post_id })
        .toArray();

      if (postItems.length > 0) {
        const pickupItems = postItems.map((item) => ({
          pickup_id,
          post_id: request.post_id,
          category_id: item.category_id || "",
          subcategory_id: item.sub_category_id || "",
          subcategory_name: item.sub_category_name || "",
          price: Number(
            item.seller_price_per_kg || item.admin_price_per_kg || 0
          ),
          approx_weight: Number(item.quantity || 0),
          total_amount: Number(item.estimated_price || 0),
        }));

        await db.collection("pickup_items").insertMany(pickupItems);
      }

      return {
        Status: "OK",
        Result: {
          message: "Request accepted successfully",
          request_id,
          post_id: request.post_id,
          accepted_collector_id: request.collector_id,
        },
      };
    } catch (error) {
      return {
        Status: "Fail",
        Result: error.message,
      };
    }
  },
  //new methods    for pickup
 getSellerPickupRequests: async (seller_id) => {
  try {
    const db = await connectDB();

    const requests = await db.collection("pickup_scrap").aggregate([
      {
        $match: {
          seller_id,
          $or: [
            { pickup_source: "direct" },
            {
              pickup_source: { $exists: false },
              request_id: { $exists: false },
              post_id: { $exists: false },
            },
          ],
        },
      },
      {
        $lookup: {
          from: "Collector",
          localField: "collector_id",
          foreignField: "collector_id",
          as: "collector_info",
        },
      },
      {
        $unwind: {
          path: "$collector_info",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "pickup_items",
          localField: "pickup_id",
          foreignField: "pickup_id",
          as: "items",
        },
      },
      {
        $project: {
          _id: 0,
          pickup_id: 1,
          seller_id: 1,
          collector_id: 1,
          collector_name: "$collector_info.name",
          collector_phone: "$collector_info.phone",
          collector_email: "$collector_info.email",
          collector_address: "$collector_info.address",
          address: 1,
          latitude: 1,
          longitude: 1,
          contact_no: 1,
          pickupdate: 1,
          pickup_time: 1,
          total_amount: 1,
          status: 1,
          seller_seen: 1,
          collector_seen: 1,
          pickup_source: 1,
          created_at: 1,
          updated_at: 1,
          items: 1,
        },
      },
      {
        $sort: { created_at: -1 },
      },
    ]).toArray();

    return {
      Status: "OK",
      Result: requests,
    };
  } catch (error) {
    return {
      Status: "Fail",
      Result: error.message,
    };
  }
},
// getCollectorPickupRequests: async (collector_id) => {
//   try {
//     const db = await connectDB();

//     const requests = await db.collection("pickup_scrap").aggregate([
//       {
//         $match: { collector_id },
//       },
//       {
//         $lookup: {
//           from: "pickup_items",
//           localField: "pickup_id",
//           foreignField: "pickup_id",
//           as: "items",
//         },
//       },
//       {
//         $project: {
//           _id: 0,
//           pickup_id: 1,
//           seller_id: 1,
//           collector_id: 1,
//           address: 1,
//           latitude: 1,
//           longitude: 1,
//           contact_no: 1,
//           pickupdate: 1,
//           pickup_time: 1,
//           total_amount: 1,
//           status: 1,
//           seller_seen: 1,
//           collector_seen: 1,
//           created_at: 1,
//           updated_at: 1,
//           items: 1,
//         },
//       },
//       {
//         $sort: { created_at: -1 },
//       },
//     ]).toArray();

//     return {
//       Status: "OK",
//       Result: requests,
//     };
//   } catch (error) {
//     return {
//       Status: "Fail",
//       Result: error.message,
//     };
//   }
// },
getCollectorPickupRequests: async (collector_id) => {
  try {
    const db = await connectDB();

    const requests = await db.collection("pickup_scrap").aggregate([
      {
        $match: {
          collector_id,
          $or: [
            { pickup_source: "direct" },
            {
              pickup_source: { $exists: false },
              request_id: { $exists: false },
              post_id: { $exists: false },
            },
          ],
        },
      },
      {
        $lookup: {
          from: "sellers",
          localField: "seller_id",
          foreignField: "seller_id",
          as: "seller_info",
        },
      },
      {
        $unwind: {
          path: "$seller_info",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "pickup_items",
          localField: "pickup_id",
          foreignField: "pickup_id",
          as: "items",
        },
      },
      {
        $project: {
          _id: 0,
          pickup_id: 1,
          seller_id: 1,
          collector_id: 1,
          seller_name: "$seller_info.name",
          seller_email: "$seller_info.email",
          seller_phone: "$seller_info.phone",
          seller_address: "$seller_info.address",
          seller_latitude: "$seller_info.latitude",
          seller_longitude: "$seller_info.longitude",
          address: 1,
          latitude: 1,
          longitude: 1,
          contact_no: 1,
          pickupdate: 1,
          pickup_time: 1,
          total_amount: 1,
          status: 1,
          seller_seen: 1,
          collector_seen: 1,
          pickup_source: 1,
          created_at: 1,
          updated_at: 1,
          items: 1,
        },
      },
      {
        $sort: { created_at: -1 },
      },
    ]).toArray();

    return {
      Status: "OK",
      Result: requests,
    };
  } catch (error) {
    return {
      Status: "Fail",
      Result: error.message,
    };
  }
},
// acceptDirectPickupRequest: async (pickup_id) => {
//   try {
//     const db = await connectDB();

//     const pickup = await db.collection("pickup_scrap").findOne({ pickup_id });

//     if (!pickup) {
//       return {
//         Status: "Fail",
//         Result: "Pickup request not found",
//       };
//     }

//     if (pickup.status !== "pending") {
//       return {
//         Status: "Fail",
//         Result: "Only pending request can be accepted",
//       };
//     }

//     await db.collection("pickup_scrap").updateOne(
//       { pickup_id },
//       {
//         $set: {
//           status: "accepted",
//           seller_seen: false,
//           collector_seen: true,
//           updated_at: new Date(),
//         },
//       }
//     );

//     return {
//       Status: "OK",
//       Result: "Pickup request accepted successfully",
//     };
//   } catch (error) {
//     return {
//       Status: "Fail",
//       Result: error.message,
//     };
//   }
// },
acceptDirectPickupRequest: async (pickup_id) => {
  try {
    const db = await connectDB();

    const pickup = await db.collection("pickup_scrap").findOne({ pickup_id });

    if (!pickup) {
      return {
        Status: "Fail",
        Result: "Pickup request not found",
      };
    }

    const pickupSource = String(pickup.pickup_source || "").trim().toLowerCase();

    if (
      pickupSource &&
      pickupSource !== "direct"
    ) {
      return {
        Status: "Fail",
        Result: "Only direct pickup request can be accepted here",
      };
    }

    const currentStatus = String(pickup.status || "").trim().toLowerCase();

    if (currentStatus === "accepted") {
      return {
        Status: "Fail",
        Result: "This request is already accepted",
      };
    }

    if (currentStatus === "rejected") {
      return {
        Status: "Fail",
        Result: "This request is already rejected",
      };
    }

    if (currentStatus !== "pending") {
      return {
        Status: "Fail",
        Result: `Only pending request can be accepted. Current status is ${pickup.status}`,
      };
    }

    await db.collection("pickup_scrap").updateOne(
      { pickup_id },
      {
        $set: {
          status: "accepted",
          seller_seen: false,
          collector_seen: true,
          updated_at: new Date(),
        },
      }
    );

    return {
      Status: "OK",
      Result: "Pickup request accepted successfully",
    };
  } catch (error) {
    return {
      Status: "Fail",
      Result: error.message,
    };
  }
},
// rejectDirectPickupRequest: async (pickup_id) => {
//   try {
//     const db = await connectDB();

//     const pickup = await db.collection("pickup_scrap").findOne({ pickup_id });

//     if (!pickup) {
//       return {
//         Status: "Fail",
//         Result: "Pickup request not found",
//       };
//     }

//     if (pickup.status !== "pending") {
//       return {
//         Status: "Fail",
//         Result: "Only pending request can be rejected",
//       };
//     }

//     await db.collection("pickup_scrap").updateOne(
//       { pickup_id },
//       {
//         $set: {
//           status: "rejected",
//           seller_seen: false,
//           collector_seen: true,
//           updated_at: new Date(),
//         },
//       }
//     );

//     return {
//       Status: "OK",
//       Result: "Pickup request rejected successfully",
//     };
//   } catch (error) {
//     return {
//       Status: "Fail",
//       Result: error.message,
//     };
//   }
// },
rejectDirectPickupRequest: async (pickup_id) => {
  try {
    const db = await connectDB();

    const pickup = await db.collection("pickup_scrap").findOne({ pickup_id });

    if (!pickup) {
      return {
        Status: "Fail",
        Result: "Pickup request not found",
      };
    }

    const pickupSource = String(pickup.pickup_source || "").trim().toLowerCase();

    if (
      pickupSource &&
      pickupSource !== "direct"
    ) {
      return {
        Status: "Fail",
        Result: "Only direct pickup request can be rejected here",
      };
    }

    const currentStatus = String(pickup.status || "").trim().toLowerCase();

    if (currentStatus === "accepted") {
      return {
        Status: "Fail",
        Result: "Accepted request cannot be rejected",
      };
    }

    if (currentStatus === "rejected") {
      return {
        Status: "Fail",
        Result: "This request is already rejected",
      };
    }

    if (currentStatus !== "pending") {
      return {
        Status: "Fail",
        Result: `Only pending request can be rejected. Current status is ${pickup.status}`,
      };
    }

    await db.collection("pickup_scrap").updateOne(
      { pickup_id },
      {
        $set: {
          status: "rejected",
          seller_seen: false,
          collector_seen: true,
          updated_at: new Date(),
        },
      }
    );

    return {
      Status: "OK",
      Result: "Pickup request rejected successfully",
    };
  } catch (error) {
    return {
      Status: "Fail",
      Result: error.message,
    };
  }
},
getCollectorAcceptedPickups: async (collector_id) => {
  try {
    const db = await connectDB();

    const requests = await db.collection("pickup_scrap").aggregate([
      {
        $match: {
          collector_id,
          status: { $in: ["accepted", "scheduled"] },
        },
      },
      {
        $lookup: {
          from: "sellers",
          localField: "seller_id",
          foreignField: "seller_id",
          as: "seller_info",
        },
      },
      {
        $unwind: {
          path: "$seller_info",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "pickup_items",
          localField: "pickup_id",
          foreignField: "pickup_id",
          as: "items",
        },
      },
      {
        $project: {
          _id: 0,
          pickup_id: 1,
          request_id: 1,
          post_id: 1,
          seller_id: 1,
          collector_id: 1,
          seller_name: "$seller_info.name",
          seller_email: "$seller_info.email",
          seller_phone: "$seller_info.phone",
          seller_address: "$seller_info.address",
          seller_latitude: "$seller_info.latitude",
          seller_longitude: "$seller_info.longitude",
          address: 1,
          latitude: 1,
          longitude: 1,
          contact_no: 1,
          pickupdate: 1,
          pickup_time: 1,
          total_amount: 1,
          status: 1,
          pickup_source: 1,
          seller_seen: 1,
          collector_seen: 1,
          created_at: 1,
          updated_at: 1,
          items: 1,
        },
      },
      {
        $sort: { created_at: -1 },
      },
    ]).toArray();

    return {
      Status: "OK",
      Result: requests,
    };
  } catch (error) {
    return {
      Status: "Fail",
      Result: error.message,
    };
  }
},
completePickupByCollector: async (pickup_id, data) => {
  try {
    const db = await connectDB();

    const { actual_items = [], completed_by } = data || {};

    const pickup = await db.collection("pickup_scrap").findOne({ pickup_id });

    if (!pickup) {
      return {
        Status: "Fail",
        Result: "Pickup not found",
      };
    }

    const currentStatus = String(pickup.status || "").trim().toLowerCase();

    if (!["accepted", "scheduled"].includes(currentStatus)) {
      return {
        Status: "Fail",
        Result: `Only accepted or scheduled pickup can be completed. Current status is ${pickup.status}`,
      };
    }

    if (!Array.isArray(actual_items) || actual_items.length === 0) {
      return {
        Status: "Fail",
        Result: "actual_items is required",
      };
    }

    const finalItems = actual_items.map((item) => ({
      category_id: item.category_id || "",
      subcategory_id: item.subcategory_id || "",
      subcategory_name: item.subcategory_name || "",
      expected_weight: Number(item.expected_weight || 0),
      actual_weight: Number(item.actual_weight || 0),
      price: Number(item.price || 0),
      final_amount: Number(item.actual_weight || 0) * Number(item.price || 0),
    }));

    const invalidItem = finalItems.find(
      (item) => Number(item.actual_weight || 0) <= 0
    );

    if (invalidItem) {
      return {
        Status: "Fail",
        Result: "All actual weights must be greater than 0",
      };
    }

    const final_total_weight = finalItems.reduce(
      (sum, item) => sum + Number(item.actual_weight || 0),
      0
    );

    const final_total_amount = finalItems.reduce(
      (sum, item) => sum + Number(item.final_amount || 0),
      0
    );

    await db.collection("pickup_scrap").updateOne(
      { pickup_id },
      {
        $set: {
          status: "completed",
          completed_by: completed_by || "collector",
          completed_at: new Date(),
          final_total_weight,
          final_total_amount,
          final_items: finalItems,
          updated_at: new Date(),
        },
      }
    );

    if (pickup.post_id) {
      await db.collection("seller_public_posts").updateOne(
        { post_id: pickup.post_id },
        {
          $set: {
            status: "completed",
            updated_at: new Date(),
          },
        }
      );
    }

    const seller = await db.collection("sellers").findOne({
      seller_id: pickup.seller_id,
    });

    if (seller && seller.email) {
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: "smartscrapp@gmail.com",
          pass: "spwadzklkolwqtbv",
        },
      });

      const itemRows = finalItems
        .map(
          (item) => `
            <tr>
              <td style="padding:10px; border:1px solid #ddd;">${item.subcategory_name}</td>
              <td style="padding:10px; border:1px solid #ddd;">${item.actual_weight} kg</td>
              <td style="padding:10px; border:1px solid #ddd;">₹ ${item.price}</td>
              <td style="padding:10px; border:1px solid #ddd;">₹ ${item.final_amount.toFixed(2)}</td>
            </tr>
          `
        )
        .join("");

      await transporter.sendMail({
        from: "smartscrapp@gmail.com",
        to: seller.email,
        subject: "SmartScrap - Pickup Completed Successfully",
        html: `
          <div style="font-family: Arial, sans-serif; background:#f4f6f8; padding:30px;">
            <div style="max-width:700px; margin:auto; background:white; border-radius:8px; overflow:hidden; box-shadow:0 2px 8px rgba(0,0,0,0.1);">
              
              <div style="background:#2e7d32; color:white; padding:20px; text-align:center;">
                <h1 style="margin:0;">SmartScrap</h1>
                <p style="margin:5px 0 0;">Pickup Completed</p>
              </div>

              <div style="padding:30px;">
                <h2 style="color:#333;">Hello ${seller.name || "Seller"},</h2>

                <p>Your scrap pickup has been completed successfully.</p>
                <p>The collector has confirmed the final collected scrap weight.</p>

                <div style="background:#f1f1f1; padding:20px; border-radius:6px; margin:20px 0;">
                  <p style="margin:5px 0;"><b>Pickup ID:</b> ${pickup_id}</p>
                  <p style="margin:5px 0;"><b>Total Collected Weight:</b> ${final_total_weight.toFixed(2)} kg</p>
                  <p style="margin:5px 0;"><b>Total Final Amount:</b> ₹ ${final_total_amount.toFixed(2)}</p>
                </div>

                <h3 style="color:#333; margin-top:25px;">Collected Scrap Details</h3>

                <table style="width:100%; border-collapse:collapse; margin-top:10px;">
                  <thead>
                    <tr style="background:#e8f5e9;">
                      <th style="padding:10px; border:1px solid #ddd;">Scrap Item</th>
                      <th style="padding:10px; border:1px solid #ddd;">Collected Kg</th>
                      <th style="padding:10px; border:1px solid #ddd;">Price / Kg</th>
                      <th style="padding:10px; border:1px solid #ddd;">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${itemRows}
                  </tbody>
                </table>

                <p style="margin-top:25px;">
                  Thank you for using <b>SmartScrap</b>.
                </p>

                <p>
                  We appreciate your contribution towards smart recycling and a cleaner environment.
                </p>

                <p style="margin-top:25px;">
                  Regards,<br/>
                  <b>SmartScrap Team</b>
                </p>
              </div>

              <div style="background:#f4f4f4; padding:15px; text-align:center; font-size:12px; color:#777;">
                © 2026 SmartScrap. All Rights Reserved.
              </div>
            </div>
          </div>
        `,
      });
    }

    return {
      Status: "OK",
      Result: {
        pickup_id,
        status: "completed",
        final_total_weight,
        final_total_amount,
      },
      Message: "Pickup completed successfully and seller email sent",
    };
  } catch (error) {
    return {
      Status: "Fail",
      Result: error.message,
    };
  }
},

};

module.exports = PickupRepository;