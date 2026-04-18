const { connectDB } = require("../dbConfig");
const nodemailer = require("nodemailer");

const SellerRepository = {
  RegisterSeller: async (data) => {
    try {
      const db = await connectDB();

      const exist = await db.collection("sellers").findOne({
        email: data.email,
      });

      if (exist) {
        return {
          Status: "Error",
          Result: "Email already exists",
        };
      }

      const existingPhone = await db.collection("sellers").findOne({
        phone: data.phone,
      });

      if (existingPhone) {
        return {
          Status: "Error",
          Result: "Phone already exists",
        };
      }

      // AUTO GENERATE SELLER ID
      const lastSeller = await db.collection("sellers")
        .find({})
        .sort({ seller_id: -1 })
        .limit(1)
        .toArray();

      let newSellerId = "SEL001";

      if (lastSeller.length > 0) {
        const lastId = lastSeller[0].seller_id; // Example: SEL005
        const number = parseInt(lastId.substring(3)) + 1;
        newSellerId = "SEL" + number.toString().padStart(3, "0");
      }

      const seller = {
        seller_id: newSellerId,
        name: data.name,
        email: data.email,
        phone: data.phone,
        address: data.address,
        latitude: data.latitude,
        longitude: data.longitude,
        password: data.password,
        created_at: new Date(),
        status: "active",
      };

      await db.collection("sellers").insertOne(seller);

      // EMAIL CONFIGURATION
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: "smartscrapp@gmail.com",
          pass: "spwadzklkolwqtbv",
        },
      });

      const mailOptions = {
        from: "smartscrapp@gmail.com",
        to: data.email,
        subject: "Welcome to SmartScrap Seller Portal",
        html: `
        <div style="font-family: Arial, Helvetica, sans-serif; background-color:#f4f6f9; padding:30px">
          <div style="max-width:600px; margin:auto; background:white; border-radius:8px; overflow:hidden; box-shadow:0 2px 8px rgba(0,0,0,0.1)">
            <div style="background:#2E86C1; color:white; padding:20px; text-align:center">
              <h2>Welcome to SmartScrap</h2>
            </div>

            <div style="padding:25px; color:#333">
              <p>Hello <b>${data.name}</b>,</p>
              <p>
                Thank you for registering as a seller on <b>SmartScrap</b>.
                Your seller account has been successfully created and activated.
              </p>

              <h3 style="margin-top:20px">Account Information</h3>
              <table style="width:100%; border-collapse:collapse">
                <tr>
                  <td style="padding:8px; border:1px solid #ddd"><b>Email</b></td>
                  <td style="padding:8px; border:1px solid #ddd">${data.email}</td>
                </tr>
                <tr>
                  <td style="padding:8px; border:1px solid #ddd"><b>Status</b></td>
                  <td style="padding:8px; border:1px solid #ddd">Active</td>
                </tr>
              </table>

              <p style="margin-top:20px">
                You can now log in to your account and start managing your selling activities on SmartScrap.
              </p>

              <p>
                If you have any questions or need assistance, please feel free to contact our support team.
              </p>

              <p style="margin-top:25px">
                Best Regards,<br>
                <b>SmartScrap Team</b>
              </p>
            </div>

            <div style="background:#f0f0f0; text-align:center; padding:15px; font-size:12px; color:#666">
              © 2026 SmartScrap. All Rights Reserved.
            </div>
          </div>
        </div>
        `,
      };

      await transporter.sendMail(mailOptions);

      return {
        Status: "OK",
        Result: "Seller registered successfully.",
      };
    } catch (error) {
      return {
        Status: "Error",
        Result: "Seller registration failed",
      };
    }
  },

  SellerLogin: async (data) => {
    try {
      const db = await connectDB();

      const seller = await db.collection("sellers").findOne({
        email: data.email,
      });

      if (!seller) {
        return {
          Status: "Error",
          Result: "Seller not found",
        };
      }

      if (seller.status === "block") {
        return {
          Status: "Error",
          Result: "Your account has been blocked",
        };
      }

      if (seller.password !== data.password) {
        return {
          Status: "Error",
          Result: "Invalid password",
        };
      }

      return {
        Status: "OK",
        Result: "Login Successful",
        Data: seller,
      };
    } catch (error) {
      return {
        Status: "Error",
        Result: error.message,
      };
    }
  },

  ForgotPassword: async (data) => {
    try {
      const db = await connectDB();

      const seller = await db.collection("sellers").findOne({
        email: data.email,
      });

      if (!seller) {
        return {
          Status: "Error",
          Result: "Seller not found",
        };
      }

      // GENERATE RANDOM PASSWORD
      const tempPassword = Math.random().toString(36).slice(-8);

      // UPDATE PASSWORD IN DATABASE
      await db.collection("sellers").updateOne(
        { email: data.email },
        {
          $set: {
            password: tempPassword,
          },
        }
      );

      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: "smartscrapp@gmail.com",
          pass: "spwadzklkolwqtbv",
        },
      });

      const mailOptions = {
        from: "smartscrapp@gmail.com",
        to: seller.email,
        subject: "SmartScrap Temporary Password",
        html: `
        <div style="font-family:Arial;padding:20px">
          <h2 style="color:#2E86C1">Password Reset Request</h2>
          <p>Hello <b>${seller.name}</b>,</p>
          <p>
            A request was received to reset your SmartScrap seller account password.
          </p>
          <p>Your temporary password is:</p>
          <h3 style="background:#f4f4f4;padding:10px">${tempPassword}</h3>
          <p>
            Please login using this password and change it immediately for security.
          </p>
          <br>
          <p>Regards</p>
          <p><b>SmartScrap Team</b></p>
        </div>
        `,
      };

      await transporter.sendMail(mailOptions);

      return {
        Status: "OK",
        Result: "Temporary password sent to your email",
      };
    } catch (error) {
      return {
        Status: "Error",
        Result: error.message,
      };
    }
  },

  ChangePassword: async (data) => {
    try {
      const db = await connectDB();

      const seller = await db.collection("sellers").findOne({
        email: data.email,
      });

      if (!seller) {
        return {
          Status: "Error",
          Result: "Seller not found",
        };
      }

      if (seller.password !== data.oldPassword) {
        return {
          Status: "Error",
          Result: "Old password incorrect",
        };
      }

      await db.collection("sellers").updateOne(
        { email: data.email },
        {
          $set: {
            password: data.newPassword,
          },
        }
      );

      return {
        Status: "OK",
        Result: "Password changed successfully",
      };
    } catch (error) {
      return {
        Status: "Error",
        Result: error.message,
      };
    }
  },

  BlockSeller: async (data) => {
    try {
      const db = await connectDB();

      const seller = await db.collection("sellers").findOne({
        seller_id: data.seller_id,
      });

      if (!seller) {
        return {
          Status: "Error",
          Result: "Seller not found",
        };
      }

      await db.collection("sellers").updateOne(
        { seller_id: data.seller_id },
        {
          $set: { status: "block" },
        }
      );

      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: "smartscrapp@gmail.com",
          pass: "spwadzklkolwqtbv",
        },
      });

      const mailOptions = {
        from: "smartscrapp@gmail.com",
        to: seller.email,
        subject: "SmartScrap Account Status Update",
        html: `
        <div style="font-family:Arial; padding:20px">
          <h2 style="color:#e74c3c;">Account Blocked</h2>
          <p>Hello <b>${seller.name}</b>,</p>
          <p>
            We would like to inform you that your seller account on
            <b>SmartScrap</b> has been temporarily <b>blocked</b> by the administrator.
          </p>
          <p>
            If you believe this action was taken by mistake or if you need further assistance,
            please contact our support team.
          </p>
          <br>
          <p><b>Seller ID:</b> ${seller.seller_id}</p>
          <p><b>Status:</b> Blocked</p>
          <br>
          <p>Regards,</p>
          <p><b>SmartScrap Support Team</b></p>
        </div>
        `,
      };

      await transporter.sendMail(mailOptions);

      return {
        Status: "OK",
        Result: "Seller blocked successfully and email sent",
      };
    } catch (error) {
      return {
        Status: "Error",
        Result: error.message,
      };
    }
  },

  ActivateSeller: async (data) => {
    try {
      const db = await connectDB();

      const seller = await db.collection("sellers").findOne({
        seller_id: data.seller_id,
      });

      if (!seller) {
        return {
          Status: "Error",
          Result: "Seller not found",
        };
      }

      await db.collection("sellers").updateOne(
        { seller_id: data.seller_id },
        {
          $set: { status: "active" },
        }
      );

      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: "smartscrapp@gmail.com",
          pass: "spwadzklkolwqtbv",
        },
      });

      const mailOptions = {
        from: "smartscrapp@gmail.com",
        to: seller.email,
        subject: "SmartScrap Account Activated",
        html: `
        <div style="font-family:Arial;padding:20px">
          <h2 style="color:#27ae60">Account Activated</h2>
          <p>Hello <b>${seller.name}</b>,</p>
          <p>
            Your seller account on <b>SmartScrap</b> has been successfully
            <b>activated</b> by the administrator.
          </p>
          <p>You can now login and continue using your seller account.</p>
          <br>
          <p><b>Seller ID:</b> ${seller.seller_id}</p>
          <p><b>Status:</b> Active</p>
          <br>
          <p>Regards</p>
          <p><b>SmartScrap Team</b></p>
        </div>
        `,
      };

      await transporter.sendMail(mailOptions);

      return {
        Status: "OK",
        Result: "Seller activated successfully and email sent",
      };
    } catch (error) {
      return {
        Status: "Error",
        Result: error.message,
      };
    }
  },

  ChangeProfile: async (data) => {
    try {
      const db = await connectDB();

      const seller = await db.collection("sellers").findOne({
        email: data.email,
      });

      if (!seller) {
        return {
          Status: "Error",
          Result: "Seller not found",
        };
      }

      let updateData = {};

      if (data.name) updateData.name = data.name;
      if (data.password) updateData.password = data.password;
      if (data.phone) updateData.phone = data.phone;
      if (data.address) updateData.address = data.address;
      if (data.latitude) updateData.latitude = data.latitude;
      if (data.longitude) updateData.longitude = data.longitude;

      await db.collection("sellers").updateOne(
        { email: data.email },
        {
          $set: updateData,
        }
      );

      return {
        Status: "OK",
        Result: "Profile updated successfully",
      };
    } catch (error) {
      return {
        Status: "Error",
        Result: error.message,
      };
    }
  },

  GetProfile: async (data) => {
    try {
      const db = await connectDB();

      const seller = await db.collection("sellers").findOne({
        seller_id: data.seller_id,
      });

      if (!seller) {
        return {
          Status: "Error",
          Result: "Seller not found",
        };
      }

      return {
        Status: "OK",
        Data: seller,
      };
    } catch (error) {
      return {
        Status: "Error",
        Result: error.message,
      };
    }
  },

  ListSellers: async () => {
    try {
      const db = await connectDB();

      const sellers = await db.collection("sellers").find().toArray();

      if (!sellers || sellers.length === 0) {
        return {
          Status: "Error",
          Result: "No sellers found",
        };
      }

      return {
        Status: "OK",
        Data: sellers,
      };
    } catch (error) {
      return {
        Status: "Error",
        Result: error.message,
      };
    }
  },

  AddStock: async (data) => {
    try {
      const db = await connectDB();

      const existingstock = await db.collection("seller_stock").findOne({
        seller_id: data.seller_id,
        category_id: data.category_id,
        sub_category_id: data.sub_category_id,
      });

      if (existingstock) {
        await db.collection("seller_stock").updateOne(
          {
            seller_id: data.seller_id,
            category_id: data.category_id,
            sub_category_id: data.sub_category_id,
          },
          {
            $inc: { quantity: parseInt(data.quantity) },
          }
        );

        return {
          Status: "OK",
          Result: "Stock quantity updated successfully",
        };
      } else {
        const stock_id = "STK" + Date.now();

        const stock = {
          stock_id: stock_id,
          seller_id: data.seller_id,
          category_id: data.category_id,
          sub_category_id: data.sub_category_id,
          quantity: parseInt(data.quantity),
          unit: data.unit,
          added_date: new Date(),
        };

        await db.collection("seller_stock").insertOne(stock);

        return {
          Status: "OK",
          Result: "Stock added successfully",
        };
      }
    } catch (error) {
      return {
        Status: "Error",
        Result: error.message,
      };
    }
  },
  ListSellersWithStock: async () => {
  try {
    const db = await connectDB();

    const sellersWithStock = await db.collection("seller_stock").aggregate([
      {
        $group: {
          _id: "$seller_id",
          total_quantity: { $sum: "$quantity" }
        }
      },
      {
        $lookup: {
          from: "sellers",
          localField: "_id",
          foreignField: "seller_id",
          as: "seller"
        }
      },
      {
        $unwind: "$seller"
      },
      {
        $match: {
          "seller.status": "active"
        }
      },
      {
        $project: {
          _id: 0,
          seller_id: "$seller.seller_id",
          name: "$seller.name",
          email: "$seller.email",
          phone: "$seller.phone",
          address: "$seller.address",
          latitude: "$seller.latitude",
          longitude: "$seller.longitude",
          status: "$seller.status",
          total_quantity: 1
        }
      }
    ]).toArray();

    if (!sellersWithStock || sellersWithStock.length === 0) {
      return {
        Status: "Error",
        Result: "No sellers with stock found"
      };
    }

    return {
      Status: "OK",
      Data: sellersWithStock
    };
  } catch (error) {
    return {
      Status: "Error",
      Result: error.message
    };
  }
}
};

module.exports = SellerRepository;