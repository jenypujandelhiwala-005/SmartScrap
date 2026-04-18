const express = require("express");
const cors = require("cors");
const path = require("path");
const upload = require("./Middleware/categoryUpload");
const scrapPriceUpload = require("./Middleware/scrapPriceUpload");

const app = express();

app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

const PORT = 3000;

// serve uploaded images
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

const AdminController = require("./Controllers/AdminController");
const CategoryController = require("./Controllers/CategoryController");
const CollectorController = require("./Controllers/CollectorController");
const SellerController = require("./Controllers/SellerController");
const ScrapPriceController = require("./Controllers/ScrapPriceController");
const SubscriptionPlanController = require("./Controllers/SubscriptionPlanController");
const SellerStockController = require("./Controllers/SellerStockController");
const PickupController = require("./Controllers/PickupController");
const EarningsController = require("./Controllers/EarningsController");
const ComplaintController = require("./Controllers/ComplaintController");
const ReviewController = require("./Controllers/ReviewController");
const SellerPublicController = require("./Controllers/SellerPublicController")

app.get("/", (req, res) => {
  res.status(200).json({
    Result: "Welcome to Smart Scrap",
  });
});

// Admin
app.post("/Admin", AdminController.saveRequest);
app.post("/Admin/ForgotPassword", AdminController.forgotPasswordRequest);
app.post("/Admin/ChangePassword", AdminController.changePasswordRequest);
app.get("/Admin/Profile/:id", AdminController.listProfileRequest);
app.post("/Admin/login", AdminController.loginRequest);

// Collector
app.post("/Collector", CollectorController.saveRequest);
app.post("/Collector/Login", CollectorController.loginRequest);
app.get("/Collector", CollectorController.listRequest);
app.post("/Collector/ForgotPassword", CollectorController.forgotPasswordRequest);
app.get("/Collector/Profile/:collector_id", CollectorController.profileRequest);
app.put("/Collector/Profile/:collector_id", CollectorController.changeProfileRequest);
app.post("/Collector/ChangePassword", CollectorController.changePasswordRequest);

app.post("/collector/stock/add", CollectorController.insertCollectorStockRequest);
app.put(
  "/collector/stock/update-quantity",
  CollectorController.updateCollectorStockQuantityRequest
);

app.get("/Admin/Collector/Pending", AdminController.listPendingCollectorsRequest);
app.put("/Admin/Collector/Status", AdminController.updateCollectorRequestStatusRequest);
app.get("/Admin/Collectors", AdminController.listAllCollectorsRequest);

// Seller
app.post("/seller/register", SellerController.RegisterSeller);
app.post("/admin/block-seller", SellerController.BlockSeller);
app.post("/admin/activate-seller", SellerController.ActivateSeller);
app.post("/seller/login", SellerController.SellerLogin);
app.post("/seller/forgot-password", SellerController.ForgotPassword);
app.post("/seller/change-password", SellerController.ChangePassword);
app.post("/seller/change-profile", SellerController.ChangeProfile);
app.post("/seller/get-profile", SellerController.GetProfile);
app.get("/seller/list", SellerController.ListSellers);
app.post("/seller/add-stock", SellerController.AddStock);
app.get("/seller/list-with-stock", SellerController.ListSellersWithStock);

// Category
app.post("/Category", upload.single("image"), CategoryController.saveRequest);
app.get("/Category", CategoryController.listRequest);
app.delete("/Category/:categoryid", CategoryController.deleteRequest);

// Scrap Price
app.post(
  "/ScrapPrice",
  scrapPriceUpload.single("sub_category_image"),
  ScrapPriceController.saveRequest
);
app.get("/ScrapPrice", ScrapPriceController.listRequest);
app.get(
  "/ScrapPrice/Category/:category_id",
  ScrapPriceController.listByCategoryRequest
);
app.put(
  "/ScrapPrice/:price_id",
  scrapPriceUpload.single("sub_category_image"),
  ScrapPriceController.updateRequest
);

// Subscription
app.post("/subscription-plan", SubscriptionPlanController.saveRequest);
app.get("/subscription-plan", SubscriptionPlanController.listRequest);
app.delete("/subscription-plan/:plan_id", SubscriptionPlanController.deleteRequest);
app.put("/subscription-plan/activate/:plan_id", SubscriptionPlanController.activateRequest);
app.post(
  "/collector-subscription",
  SubscriptionPlanController.addCollectorSubscriptionRequest
);
app.get(
  "/collector-subscription/:collector_id",
  SubscriptionPlanController.listCollectorSubscriptionsByCollectorRequest
);

// Seller Stock
app.post("/seller-stock", SellerStockController.saveRequest);
app.get("/seller-stock", SellerStockController.listRequest);
app.get("/seller-stock/:seller_id", SellerStockController.listBySellerRequest);
app.get("/seller-stock-summary/:seller_id", SellerStockController.sellerSummaryRequest);

// Pickup
app.post("/AddPickup", PickupController.Addpickup);

// NEW pickup request routes
app.post("/pickup-request/save", PickupController.savePickupRequest);
app.get(
  "/pickup-request/status/:post_id/:collector_id",
  PickupController.getPickupRequestStatus
);
app.get("/pickup-request/list/:post_id", PickupController.listRequestsByPost);
app.put("/pickup-request/accept/:request_id", PickupController.acceptPickupRequest);
app.put("/pickup-request/reject/:request_id", PickupController.rejectPickupRequest);
app.put(
  "/pickup-direct/complete/:pickup_id",
  PickupController.completePickupByCollector
);
app.get(
  "/pickup-request/collector/:collector_id",
  PickupController.listRequestsByCollector
);
app.get(
  "/pickup-request/seller/:seller_id",
  PickupController.listRequestsBySeller
);

// get unseen accepted/rejected count (for dashboard badge)
app.get(
  "/pickup-request/collector-unseen-count/:collector_id",
  PickupController.getCollectorUnseenDecisionCount
);

// mark accepted/rejected as seen (when opening request screen)
app.put(
  "/pickup-request/collector-seen/:collector_id",
  PickupController.markCollectorRequestsAsSeen
);

app.post("/request-pickup", PickupController.Addpickup);
// ADD THESE TWO ROUTES
app.post("/Collector/setup-prices", CollectorController.savePriceSetup);
app.get("/Collector/prices/:id", CollectorController.getPrices);

// Earnings
app.post("/SellerEarning", EarningsController.SellerEarning);

// Complaints
app.post("/sellerComplaint", ComplaintController.SellerComplaint);
app.post("/collectorComplaint", ComplaintController.CollectorComplaint);
app.get("/Admin/sellerComplaints", ComplaintController.GetSellerComplaints);
app.get("/Admin/collectorComplaints", ComplaintController.GetCollectorComplaints);
app.post("/Admin/resolveSellerComplaint", ComplaintController.ResolveSellerComplaint);
app.post("/Admin/resolveCollectorComplaint", ComplaintController.ResolveCollectorComplaint);

// Review
app.post("/collector/add-review", ReviewController.AddReview);
app.post("/seller/reviews", ReviewController.GetSellerReviews);
app.get("/admin/seller-ratings", ReviewController.GetSellerRatingSummary);
//post
// Seller Public
app.post("/seller-public/create", SellerPublicController.createPublicPostRequest);
app.get("/seller-public/posts", SellerPublicController.listPublicPostsRequest);
app.get("/seller-public/post/:post_id", SellerPublicController.getPublicPostByIdRequest);
app.get("/seller-public/post-items/:post_id", SellerPublicController.getPublicPostItemsRequest);
app.get("/seller-public/seller/:seller_id", SellerPublicController.listPublicPostsBySellerRequest);
app.put(
  "/pickup-request/mark-read/:seller_id",
  PickupController.markSellerRequestsAsRead
);

//new routes
// 🔹 DIRECT PICKUP FLOW (seller → collector)

// seller sees requests he sent
app.get(
  "/pickup-direct/seller/:seller_id",
  PickupController.getSellerPickupRequests
);

// collector sees requests he received
app.get(
  "/pickup-direct/collector/:collector_id",
  PickupController.getCollectorPickupRequests
);

// collector accepts request
app.put(
  "/pickup-direct/accept/:pickup_id",
  PickupController.acceptDirectPickupRequest
);

// collector rejects request
app.put(
  "/pickup-direct/reject/:pickup_id",
  PickupController.rejectDirectPickupRequest
);
app.get(
  "/pickup-accepted/collector/:collector_id",
  PickupController.getCollectorAcceptedPickups
);
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);
});