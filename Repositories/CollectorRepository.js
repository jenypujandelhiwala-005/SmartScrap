const { connectDB } = require("../dbConfig");
const nodemailer = require("nodemailer");
const crypto = require("crypto");

class CollectorRepository {
  saveCollector = async (data) => {
    try {
      const db = await connectDB();

      const {
        name,
        email,
        phone,
        password,
        address,
        longitude,
        latitude,
        area,
        city,
      } = data;

      const existingEmail = await db.collection("Collector").findOne({
        email: email,
      });

      if (existingEmail) {
        return {
          Status: "Fail",
          Result: "Email already exists",
        };
      }

      const collector_id =
        "COL" +
        Date.now() +
        crypto.randomBytes(2).toString("hex").toUpperCase();

      const result = await db.collection("Collector").insertOne({
        collector_id: collector_id,
        name: name,
        email: email,
        phone: phone,
        password: password,
        address: address,
        longitude: parseFloat(longitude),
        latitude: parseFloat(latitude),
        area: area,
        city: city,
        status: "active",
        created_at: new Date(),
      });

      if (result.acknowledged) {
        const transporter = nodemailer.createTransport({
          service: "gmail",
          auth: {
            user: "smartscrapp@gmail.com",
            pass: "spwadzklkolwqtbv",
          },
        });

        const mailOptions = {
          from: "smartscrapp@gmail.com",
          to: email,
          subject: "Welcome to SmartScrap",
          html: `
            <div style="font-family: Arial, sans-serif; background-color: #f4f6f8; padding: 30px;">
              <div style="max-width: 600px; margin: auto; background: #ffffff; border-radius: 10px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
                
                <div style="background: #1f8f4d; color: white; padding: 20px; text-align: center;">
                  <h1 style="margin: 0;">Welcome to SmartScrap</h1>
                </div>

                <div style="padding: 30px; color: #333;">
                  <h2>Hello ${name},</h2>
                  <p>
                    Thank you for registering as a <strong>collector on SmartScrap</strong>.
                  </p>
                  <p>
                    Your account has been created successfully.
                  </p>
                  
                  <p>
                    We are excited to have you as part of SmartScrap and look forward to building a cleaner and smarter scrap management system together.
                  </p>

                  <div style="margin: 30px 0; padding: 15px; background: #f0f7f3; border-left: 4px solid #1f8f4d;">
                    <p style="margin: 0;"><strong>Name:</strong> ${name}</p>
                    <p style="margin: 8px 0 0;"><strong>Email:</strong> ${email}</p>
                  </div>

                  <p>
                    Regards,<br>
                    <strong>SmartScrap Team</strong>
                  </p>
                </div>

                <div style="background: #f1f1f1; text-align: center; padding: 15px; font-size: 12px; color: #666;">
                  © 2026 SmartScrap. All rights reserved.
                </div>
              </div>
            </div>
          `,
        };

        await transporter.sendMail(mailOptions);

        return {
          Status: "OK",
          Result: "Collector registered successfully. Welcome email sent.",
        };
      } else {
        return {
          Status: "Fail",
          Result: "Collector registration failed",
        };
      }
    } catch (err) {
      return {
        Status: "Fail",
        Result: err.message,
      };
    }
  };

  loginCollector = async (data) => {
    try {
      const db = await connectDB();
      const { email, password } = data;

      if (!email || !password) {
        return {
          Status: "Fail",
          Result: "Email and password are required",
        };
      }

      const collector = await db.collection("Collector").findOne({
        email: email,
      });

      if (!collector) {
        return {
          Status: "Fail",
          Result: "Collector not found",
        };
      }

      if (collector.password !== password) {
        return {
          Status: "Fail",
          Result: "Invalid password",
        };
      }

      if (collector.status === "block") {
        return {
          Status: "Fail",
          Result: "Your account is blocked by admin",
        };
      }

      const priceEntry = await db.collection("CollectorPrices").findOne({
        collector_id: collector.collector_id,
      });

      return {
        Status: "OK",
        Result: {
          message: "Login successful",
          needs_setup: priceEntry === null,
          collector: {
            collector_id: collector.collector_id,
            name: collector.name,
            email: collector.email,
            phone: collector.phone,
            address: collector.address,
            longitude: collector.longitude,
            latitude: collector.latitude,
            area: collector.area,
            city: collector.city,
            status: collector.status,
            created_at: collector.created_at,
          },
        },
      };
    } catch (err) {
      return {
        Status: "Fail",
        Result: err.message,
      };
    }
  };

  listCollectors = async () => {
    try {
      const db = await connectDB();

      const result = await db
        .collection("Collector")
        .find({}, { projection: { _id: 0, password: 0 } })
        .toArray();

      return {
        Status: "OK",
        Result: result,
      };
    } catch (err) {
      return {
        Status: "Fail",
        Result: err.message,
      };
    }
  };

  getProfile = async (data) => {
    try {
      const db = await connectDB();

      if (!data?.collector_id) {
        return {
          Status: "Fail",
          Result: "collector_id is required",
        };
      }

      const collector = await db.collection("Collector").findOne(
        { collector_id: data.collector_id },
        {
          projection: {
            _id: 0,
            password: 0,
          },
        }
      );

      if (!collector) {
        return {
          Status: "Fail",
          Result: "Collector not found",
        };
      }

      return {
        Status: "OK",
        Result: collector,
      };
    } catch (err) {
      return {
        Status: "Fail",
        Result: err.message,
      };
    }
  };

  forgotPassword = async (data) => {
    try {
      const db = await connectDB();
      const { email } = data;

      if (!email) {
        return {
          Status: "Fail",
          Result: "Email is required",
        };
      }

      const collector = await db.collection("Collector").findOne({
        email: email,
      });

      if (!collector) {
        return {
          Status: "Fail",
          Result: "Collector email not found",
        };
      }

      const newPassword = crypto.randomBytes(4).toString("hex");

      const result = await db.collection("Collector").updateOne(
        { email: email },
        {
          $set: {
            password: newPassword,
          },
        }
      );

      if (result.modifiedCount > 0) {
        const transporter = nodemailer.createTransport({
          service: "gmail",
          auth: {
            user: "smartscrapp@gmail.com",
            pass: "spwadzklkolwqtbv",
          },
        });

        await transporter.sendMail({
          from: "smartscrapp@gmail.com",
          to: email,
          subject: "SmartScrap - Password Reset",
          html: `
            <div style="font-family: Arial, sans-serif; background:#f4f6f8; padding:30px;">
              <div style="max-width:600px; margin:auto; background:white; border-radius:10px; overflow:hidden; box-shadow:0 4px 12px rgba(0,0,0,0.1);">
                
                <div style="background:#1f8f4d; color:white; padding:22px; text-align:center;">
                  <h1 style="margin:0;">SmartScrap</h1>
                  <p style="margin:6px 0 0;">Password Reset</p>
                </div>

                <div style="padding:30px; color:#333;">
                  <h2>Hello ${collector.name},</h2>

                  <p>
                    Your SmartScrap collector account password has been successfully reset.
                  </p>

                  <p>
                    Please use the temporary password below to login to your account.
                  </p>

                  <div style="background:#f1f5f3; border-left:4px solid #1f8f4d; padding:18px; margin:20px 0; border-radius:6px;">
                    <p style="margin:0 0 10px;"><strong>Email:</strong> ${collector.email}</p>
                    <p style="margin:0;"><strong>Temporary Password:</strong> ${newPassword}</p>
                  </div>

                  <p>
                    For security reasons, we recommend changing your password after logging in.
                  </p>

                  <p style="margin-top:25px;">
                    Regards,<br>
                    <strong>SmartScrap Team</strong>
                  </p>
                </div>

                <div style="background:#f1f1f1; text-align:center; padding:14px; font-size:12px; color:#666;">
                  © 2026 SmartScrap. All rights reserved.
                </div>
              </div>
            </div>
          `,
        });

        return {
          Status: "OK",
          Result: "New password sent to collector email successfully",
        };
      }

      return {
        Status: "Fail",
        Result: "Password not updated",
      };
    } catch (err) {
      return {
        Status: "Fail",
        Result: err.message,
      };
    }
  };

  changeProfile = async (data) => {
    try {
      const db = await connectDB();

      const {
        collector_id,
        name,
        phone,
        address,
        longitude,
        latitude,
        area,
        city,
      } = data;

      if (!collector_id) {
        return {
          Status: "Fail",
          Result: "collector_id is required",
        };
      }

      const collector = await db.collection("Collector").findOne({
        collector_id,
      });

      if (!collector) {
        return {
          Status: "Fail",
          Result: "Collector not found",
        };
      }

      const updateData = {};

      if (name !== undefined) updateData.name = name;
      if (phone !== undefined) updateData.phone = phone;
      if (address !== undefined) updateData.address = address;
      if (longitude !== undefined) updateData.longitude = parseFloat(longitude);
      if (latitude !== undefined) updateData.latitude = parseFloat(latitude);
      if (area !== undefined) updateData.area = area;
      if (city !== undefined) updateData.city = city;

      if (Object.keys(updateData).length === 0) {
        return {
          Status: "Fail",
          Result: "No valid fields provided for update",
        };
      }

      const result = await db.collection("Collector").updateOne(
        { collector_id: collector_id },
        { $set: updateData }
      );

      if (result.modifiedCount > 0) {
        return {
          Status: "OK",
          Result: "Collector profile updated successfully",
        };
      } else {
        return {
          Status: "Fail",
          Result: "No changes made",
        };
      }
    } catch (err) {
      return {
        Status: "Fail",
        Result: err.message,
      };
    }
  };

  changePassword = async (data) => {
    try {
      const db = await connectDB();

      const { collector_id, oldPassword, newPassword } = data;

      if (!collector_id || !oldPassword || !newPassword) {
        return {
          Status: "Fail",
          Result: "collector_id, oldPassword and newPassword are required",
        };
      }

      if (newPassword.length < 6) {
        return {
          Status: "Fail",
          Result: "Password must be at least 6 characters",
        };
      }

      const collector = await db.collection("Collector").findOne({
        collector_id,
      });

      if (!collector) {
        return {
          Status: "Fail",
          Result: "Collector not found",
        };
      }

      if (collector.password !== oldPassword) {
        return {
          Status: "Fail",
          Result: "Old password is incorrect",
        };
      }

      if (oldPassword === newPassword) {
        return {
          Status: "Fail",
          Result: "New password must be different from old password",
        };
      }

      const result = await db.collection("Collector").updateOne(
        { collector_id },
        {
          $set: {
            password: newPassword,
          },
        }
      );

      if (result.modifiedCount > 0) {
        return {
          Status: "OK",
          Result: "Password changed successfully",
        };
      } else {
        return {
          Status: "Fail",
          Result: "No changes made",
        };
      }
    } catch (err) {
      return {
        Status: "Fail",
        Result: err.message,
      };
    }
  };

  setupCollectorPrices = async (data) => {
    try {
      const db = await connectDB();
      const { collector_id, prices } = data;

      const operations = prices.map((p) => ({
        updateOne: {
          filter: { collector_id: collector_id, price_id: p.price_id },
          update: {
            $set: {
              collector_id: collector_id,
              price_id: p.price_id,
              collector_price_per_kg: parseFloat(p.price_per_kg),
              updated_at: new Date(),
            },
          },
          upsert: true,
        },
      }));

      await db.collection("CollectorPrices").bulkWrite(operations);

      return {
        Status: "OK",
        Result: "Prices saved successfully",
      };
    } catch (err) {
      return {
        Status: "Fail",
        Result: err.message,
      };
    }
  };

  getCollectorPrices = async (collector_id) => {
    try {
      const db = await connectDB();

      const prices = await db.collection("CollectorPrices").aggregate([
        {
          $match: {
            collector_id: collector_id,
          },
        },
        {
          $lookup: {
            from: "ScrapPrice",
            localField: "price_id",
            foreignField: "price_id",
            as: "masterDetails",
          },
        },
        {
          $unwind: "$masterDetails",
        },
        {
          $project: {
            _id: 0,
            price_id: 1,
            category_id: "$masterDetails.category_id",
            sub_category_id: "$masterDetails.sub_category_id",
            collector_price_per_kg: 1,
            admin_price: "$masterDetails.price_per_kg",
            sub_category_name: "$masterDetails.sub_category_name",
            sub_category_image: "$masterDetails.sub_category_image",
            category_name: "$masterDetails.category_name",
          },
        },
      ]).toArray();

      return {
        Status: "OK",
        Result: prices,
      };
    } catch (err) {
      return {
        Status: "Fail",
        Result: err.message,
      };
    }
  };
}

module.exports = new CollectorRepository();