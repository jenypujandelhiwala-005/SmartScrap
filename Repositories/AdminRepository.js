const { connectDB } = require("../dbConfig");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const nodemailer = require("nodemailer");
const { ObjectId } = require("mongodb");

class AdminRepository {

saveAdmin = async (data) => {

    try {

        const db = await connectDB();

        const existAdmin = await db.collection("Admin").findOne({
            email: data.email
        });

        if (existAdmin) {
            return {
                Status: "Fail",
                Result: "Admin already exists"
            };
        }

        // Generate auto password
        const autoPassword = crypto.randomBytes(4).toString("hex");

        // Encrypt password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(autoPassword, salt);

        // Save admin
        const result = await db.collection("Admin").insertOne({
            name: data.name,
            email: data.email,
            phone: data.phone,
            password: hashedPassword,
           status: data.status || "active",
            created_at: new Date(),
            last_login: null
        });

        if (result.acknowledged) {

            const transporter = nodemailer.createTransport({
                service: "gmail",
                auth: {
                    user: "smartscrapp@gmail.com",
                    pass: "spwadzklkolwqtbv"
                }
            });

            await transporter.sendMail({
                from: "smartscrapp@gmail.com",
                to: data.email,
                subject: "Admin Account Created",
                html: `
                <div style="font-family: Arial, sans-serif; background:#f4f6f8; padding:30px;">
                    
                    <div style="max-width:600px; margin:auto; background:white; border-radius:8px; overflow:hidden; box-shadow:0 2px 8px rgba(0,0,0,0.1);">
                        
                        <div style="background:#2e7d32; color:white; padding:20px; text-align:center;">
                            <h1 style="margin:0;">SmartScrap</h1>
                            <p style="margin:5px 0 0;">Scrap Management System</p>
                        </div>

                        <div style="padding:30px;">
                            <h2 style="color:#333;">Welcome to SmartScrap</h2>
                            
                            <p>Hello <b>${data.name}</b>,</p>
                            
                            <p>Your admin account has been successfully created. 
                            Please use the credentials below to login.</p>

                            <div style="background:#f1f1f1; padding:20px; border-radius:6px; margin:20px 0;">
                                <p style="margin:5px 0;"><b>Email:</b> ${data.email}</p>
                                <p style="margin:5px 0;"><b>Password:</b> ${autoPassword}</p>
                            </div>

                            <p>Please change your password after your first login for security.</p>

                        </div>

                        <div style="background:#f4f4f4; padding:15px; text-align:center; font-size:12px; color:#777;">
                            © 2026 SmartScrap. All Rights Reserved.
                        </div>

                    </div>

                </div>
                `
            });

            return {
                Status: "OK",
                Result: "Admin saved and email sent"
            };
        }

        return {
            Status: "Fail",
            Result: "Admin not saved"
        };

    } catch (err) {

        return {
            Status: "Fail",
            Result: err.message
        };
    }
};

listProfile = async (data) => {
    try {
        const db = await connectDB();

        if (!data?.id) {
            return {
                Status: "Fail",
                Result: "Id is required"
            };
        }

        const admin = await db.collection("Admin").findOne(
            { _id: new ObjectId(data.id) },
            { projection: { password: 0 } }
        );

        if (!admin) {
            return {
                Status: "Fail",
                Result: "Admin not found"
            };
        }

        return {
            Status: "OK",
            Result: admin
        };

    } catch (err) {
        return {
            Status: "Fail",
            Result: err.message
        };
    }
};


    forgotPassword = async (data) => {
        try {
            const db = await connectDB();

            const existAdmin = await db.collection("Admin").findOne({
                email: data.email
            });

            if (!existAdmin) {
                return {
                    Status: "Fail",
                    Result: "Admin email not found"
                };
            }

            const newPassword = crypto.randomBytes(4).toString("hex");
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(newPassword, salt);

            const result = await db.collection("Admin").updateOne(
                { email: data.email },
                {
                    $set: {
                        password: hashedPassword
                    }
                }
            );

            if (result.modifiedCount > 0) {
                const transporter = nodemailer.createTransport({
                    service: "gmail",
                    auth: {
                        user: "jenypujandelhiwala@gmail.com",
                        pass: "pyhopjcpipwmnzvw"
                    }
                });

                await transporter.sendMail({
                    from: "jenypujandelhiwala@gmail.com",
                    to: data.email,
                    subject: "SmartScrap - Forgot Password",
                    html: `
                    <div style="font-family: Arial, sans-serif; background:#f4f6f8; padding:30px;">
                        <div style="max-width:600px; margin:auto; background:white; border-radius:8px; overflow:hidden; box-shadow:0 2px 8px rgba(0,0,0,0.1);">
                            
                            <div style="background:#d32f2f; color:white; padding:20px; text-align:center;">
                                <h1 style="margin:0;">SmartScrap</h1>
                                <p style="margin:5px 0 0;">Password Reset</p>
                            </div>

                            <div style="padding:30px;">
                                <h2 style="color:#333;">Forgot Password Request</h2>
                                <p>Hello,</p>
                                <p>Your password has been reset successfully. Use the new password below to log in:</p>

                                <div style="background:#f1f1f1; padding:20px; border-radius:6px; margin:20px 0;">
                                    <p style="margin:5px 0;"><b>Email:</b> ${data.email}</p>
                                    <p style="margin:5px 0;"><b>New Password:</b> ${newPassword}</p>
                                </div>

                                <p>Please change your password after login for better security.</p>
                            </div>

                            <div style="background:#f4f4f4; padding:15px; text-align:center; font-size:12px; color:#777;">
                                © 2026 SmartScrap. All Rights Reserved.
                            </div>
                        </div>
                    </div>
                    `
                });

                return {
                    Status: "OK",
                    Result: "New password sent to admin email"
                };
            }

            return {
                Status: "Fail",
                Result: "Password not updated"
            };

        } catch (err) {
            return {
                Status: "Fail",
                Result: err.message
            };
        }
    };

    loginAdmin = async (data) => {
    try {
        const db = await connectDB();


        const admin = await db.collection("Admin").findOne({
            email: data.email
        });

        if (!admin) {
            return {
                Status: "Fail",
                Result: "Admin not found with this email"
            };
        }

        // 2. Check if account is active (optional but recommended)
       

        // 3. Compare hashed password
        const isMatch = await bcrypt.compare(data.password, admin.password);

        if (!isMatch) {
            return {
                Status: "Fail",
                Result: "Invalid password"
            };
        }

        // 4. Update last login time
        await db.collection("Admin").updateOne(
            { _id: admin._id },
            { $set: { last_login: new Date() } }
        );

        // 5. Return admin data (excluding password)
        const { password, ...adminData } = admin;
        return {
            Status: "OK",
            Result: adminData
        };

    } catch (err) {
        return {
            Status: "Fail",
            Result: err.message
        };
    }
};

  changePassword = async (data) => {

    try {

        const db = await connectDB();

        const admin = await db.collection("Admin").findOne({
            email: data.email
        });

        if (!admin) {
            return {
                Status: "Fail",
                Result: "Admin not found"
            };
        }

        // check old password
        const match = await bcrypt.compare(data.oldPassword, admin.password);

        if (!match) {
            return {
                Status: "Fail",
                Result: "Old password incorrect"
            };
        }

        // encrypt new password
        const salt = await bcrypt.genSalt(10);
        const newHashedPassword = await bcrypt.hash(data.newPassword, salt);

        const result = await db.collection("Admin").updateOne(
            { email: data.email },
            {
                $set: {
                    password: newHashedPassword
                }
            }
        );

        if (result.modifiedCount > 0) {

            const transporter = nodemailer.createTransport({
                service: "gmail",
                auth: {
                    user: "jenypujandelhiwala@gmail.com",
                    pass: "pyhopjcpipwmnzvw"
                }
            });

            await transporter.sendMail({
                from: "jenypujandelhiwala@gmail.com",
                to: data.email,
                subject: "SmartScrap - Password Changed Successfully",
                html: `
                <div style="font-family: Arial, sans-serif; background:#f4f6f8; padding:30px;">
                    <div style="max-width:600px; margin:auto; background:white; border-radius:8px; overflow:hidden; box-shadow:0 2px 8px rgba(0,0,0,0.1);">
                        
                        <div style="background:#2e7d32; color:white; padding:20px; text-align:center;">
                            <h1 style="margin:0;">SmartScrap</h1>
                            <p style="margin:5px 0 0;">Password Changed</p>
                        </div>

                        <div style="padding:30px;">
                            <h2 style="color:#333;">Password Updated Successfully</h2>
                            <p>Hello,</p>
                            <p>Your admin account password has been changed successfully.</p>

                            <div style="background:#f1f1f1; padding:20px; border-radius:6px; margin:20px 0;">
                                <p style="margin:5px 0;"><b>Email:</b> ${data.email}</p>
                                <p style="margin:5px 0;"><b>Current Password:</b> ${data.newPassword}</p>
                            </div>

                            <p>If you did not make this change, please reset your password immediately.</p>
                        </div>

                        <div style="background:#f4f4f4; padding:15px; text-align:center; font-size:12px; color:#777;">
                            © 2026 SmartScrap. All Rights Reserved.
                        </div>
                    </div>
                </div>
                `
            });

            return {
                Status: "OK",
                Result: "Password changed successfully and email sent"
            };
        }

        return {
            Status: "Fail",
            Result: "Password not updated"
        };

    } catch (err) {

        return {
            Status: "Fail",
            Result: err.message
        };

    }

};
listPendingCollectors = async () => {
    try {
        const db = await connectDB();

        const collectors = await db.collection("Collector")
            .find(
                { status: "pending" },
                { projection: { _id: 0, password: 0 } }
            )
            .toArray();

        return {
            Status: "OK",
            Result: collectors
        };

    } catch (err) {
        return {
            Status: "Fail",
            Result: err.message
        };
    }
};

updateCollectorRequestStatus = async (data) => {
    try {
        const db = await connectDB();

        const { collector_id, status } = data;

        if (!collector_id || !status) {
            return {
                Status: "Fail",
                Result: "collector_id and status are required"
            };
        }

        if (!["active", "block"].includes(status)) {
            return {
                Status: "Fail",
                Result: "Status must be active or block"
            };
        }

        const collector = await db.collection("Collector").findOne({ collector_id: collector_id });

        if (!collector) {
            return {
                Status: "Fail",
                Result: "Collector not found"
            };
        }

        // if same status already exists
        if (collector.status === status) {
            return {
                Status: "Fail",
                Result: `Collector is already ${status}`
            };
        }

        const result = await db.collection("Collector").updateOne(
            { collector_id: collector_id },
            {
                $set: {
                    status: status
                }
            }
        );

        if (result.modifiedCount > 0) {
            const transporter = nodemailer.createTransport({
                service: "gmail",
                auth: {
                    user: "smartscrapp@gmail.com",
                    pass: "spwadzklkolwqtbv"
                }
            });

            let subject = "";
            let html = "";

            if (status === "active") {
                subject = "SmartScrap - Collector Account Approved";
                html = `
                <div style="font-family: Arial, sans-serif; background:#f4f6f8; padding:30px;">
                    <div style="max-width:600px; margin:auto; background:white; border-radius:8px; overflow:hidden; box-shadow:0 2px 8px rgba(0,0,0,0.1);">
                        <div style="background:#2e7d32; color:white; padding:20px; text-align:center;">
                            <h1 style="margin:0;">SmartScrap</h1>
                            <p style="margin:5px 0 0;">Collector Approval</p>
                        </div>

                        <div style="padding:30px;">
                            <h2>Hello ${collector.name},</h2>
                            <p>Your collector account has been approved by the admin.</p>
                            <p>You can now login and access collector features.</p>

                            <div style="background:#f1f1f1; padding:20px; border-radius:6px; margin:20px 0;">
                                <p><b>Collector ID:</b> ${collector.collector_id}</p>
                                <p><b>Email:</b> ${collector.email}</p>
                                <p><b>Status:</b> Active</p>
                            </div>

                            <p>Welcome to SmartScrap.</p>
                        </div>

                        <div style="background:#f4f4f4; padding:15px; text-align:center; font-size:12px; color:#777;">
                            © 2026 SmartScrap. All Rights Reserved.
                        </div>
                    </div>
                </div>
                `;
            } else if (status === "block") {
                subject = "SmartScrap - Collector Account Blocked";
                html = `
                <div style="font-family: Arial, sans-serif; background:#f4f6f8; padding:30px;">
                    <div style="max-width:600px; margin:auto; background:white; border-radius:8px; overflow:hidden; box-shadow:0 2px 8px rgba(0,0,0,0.1);">
                        <div style="background:#c62828; color:white; padding:20px; text-align:center;">
                            <h1 style="margin:0;">SmartScrap</h1>
                            <p style="margin:5px 0 0;">Account Status Update</p>
                        </div>

                        <div style="padding:30px;">
                            <h2>Hello ${collector.name},</h2>
                            <p>Your collector account has been blocked by the admin.</p>
                            <p>You will not be able to login until the account is activated again.</p>

                            <div style="background:#f1f1f1; padding:20px; border-radius:6px; margin:20px 0;">
                                <p><b>Collector ID:</b> ${collector.collector_id}</p>
                                <p><b>Email:</b> ${collector.email}</p>
                                <p><b>Status:</b> Block</p>
                            </div>

                            <p>For more details, please contact SmartScrap admin.</p>
                        </div>

                        <div style="background:#f4f4f4; padding:15px; text-align:center; font-size:12px; color:#777;">
                            © 2026 SmartScrap. All Rights Reserved.
                        </div>
                    </div>
                </div>
                `;
            }

            await transporter.sendMail({
                from: "smartscrapp@gmail.com",
                to: collector.email,
                subject: subject,
                html: html
            });

            return {
                Status: "OK",
                Result: `Collector status updated to ${status} successfully`
            };
        }

        return {
            Status: "Fail",
            Result: "Collector status not updated"
        };

    } catch (err) {
        return {
            Status: "Fail",
            Result: err.message
        };
    }
};
listProfile = async (data) => {
    try {
        const db = await connectDB();

        if (!data?.id) {
            return {
                Status: "Fail",
                Result: "Admin id is required"
            };
        }

        const admin = await db.collection("Admin").findOne(
            { _id: new ObjectId(data.id) },
            {
                projection: {
                    password: 0
                }
            }
        );

        if (!admin) {
            return {
                Status: "Fail",
                Result: "Admin not found"
            };
        }

        return {
            Status: "OK",
            Result: admin
        };

    } catch (err) {
        return {
            Status: "Fail",
            Result: err.message
        };
    }
};
listAllCollectors = async () => {
    try {

        const db = await connectDB();

        const collectors = await db.collection("Collector")
            .find({}, {
                projection: {
                    _id: 0,
                    password: 0
                }
            })
            .toArray();

        return {
            Status: "OK",
            Result: collectors
        };

    } catch (err) {

        return {
            Status: "Fail",
            Result: err.message
        };

    }
};
}

module.exports = new AdminRepository();
