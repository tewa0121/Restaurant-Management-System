


// // backend/server.js
// const express = require("express");
// const cors = require("cors");
// const path = require("path");
// require("dotenv").config();

// // Fail fast: never run with a missing or weak secret
// if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
//   console.error("JWT_SECRET is missing or too short in backend/.env");
//   process.exit(1);
// }

// // Import DB (This triggers your database.js)
// const db = require("./config/database");

// // Import Middleware
// const { notFound, errorHandler } = require("./middleware/errorHandler");

// // Import Routes
// const authRoutes = require("./routes/authRoutes");
// const menuRoutes = require("./routes/menuRoutes");
// const vipRoutes = require("./routes/vipRoutes");
// const tableRoutes = require("./routes/tableRoutes");
// const orderRoutes = require("./routes/orderRoutes");
// const kitchenRoutes = require("./routes/kitchenRoutes");

// const restaurantRoutes = require('./routes/restaurantRoutes');


// // Users & Roles management
// const userRoutes = require("./routes/userRoutes");
// const roleRoutes = require("./routes/roleRoutes");

// // Cashier area
// const invoiceRoutes = require("./routes/invoiceRoutes");
// const paymentRoutes = require("./routes/paymentRoutes");
// const paymentAccountRoutes = require("./routes/paymentAccountRoutes");
// const refundRoutes = require("./routes/refundRoutes");
// const reportRoutes = require("./routes/reportRoutes");
// const cashSessionRoutes = require("./routes/cashSessionRoutes");
// const customerRoutes = require("./routes/customerRoutes");
// const inventoryRoutes = require("./routes/inventoryRoutes");
// // 1. Import the supplier routes file
// const supplierRoutes = require("./routes/supplierRoutes");
// const employeeRoutes = require("./routes/employeeRoutes");

// // Dashboards
// const dashboardRoutes = require("./routes/dashboardRoutes");

// const favoriteRoutes = require("./routes/favoriteRoutes");


// const addressRoutes = require("./routes/addressRoutes");
// const reservationRoutes = require("./routes/reservationRoutes");

// const deliveryRoutes = require("./routes/deliveryRoutes");

// // Mount with your other route files (before any 404 catch-all)






// const app = express();

// // Middleware
// app.use(cors());
// app.use(express.json());

// // Serve uploaded files (e.g., dish images) from backend/uploads
// app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// // Request logger
// app.use((req, res, next) => {
//   console.log(req.method, req.url);
//   next();
// });

// // Mount Routes
// app.use("/api/auth", authRoutes);
// app.use("/api/menu", menuRoutes);
// app.use("/api/vip", vipRoutes);
// app.use("/api/tables", tableRoutes);
// app.use("/api/orders", orderRoutes);
// app.use("/api/kitchen", kitchenRoutes);
// app.use("/api/inventory", inventoryRoutes);
// app.use("/api/employees", employeeRoutes);
// // ... other routes ...
// app.use("/api/favorites", favoriteRoutes);
// app.use("/api/restaurants", restaurantRoutes);
// app.use("/api/reservations", reservationRoutes);
// // Users & Roles routes
// app.use("/api/users", userRoutes);
// app.use("/api/roles", roleRoutes);
// app.use("/api/deliveries", deliveryRoutes);
// // Cashier area


// app.use("/api/invoices", invoiceRoutes);
// app.use("/api/payments", paymentRoutes);
// app.use("/api/payment-accounts", paymentAccountRoutes); // restaurant Telebirr / CBE / bank accounts
// app.use("/api/refunds", refundRoutes);
// app.use("/api/reports", reportRoutes);
// app.use("/api/cash-sessions", cashSessionRoutes);
// app.use("/api/customers", customerRoutes);

// app.use("/api/addresses", addressRoutes);

// // 2. Mount the routes onto the Express app (before your 404 / error-handling middleware)
// app.use("/api/suppliers", supplierRoutes);

// // Dashboards
// app.use("/api/dashboard", dashboardRoutes);

// // Health Check
// app.get("/health", (req, res) => {
//   res.json({ status: "OK", message: "Restaurant API is running" });
// });

// // Error Handling Middleware (must stay AFTER all the routes)
// app.use(notFound);
// app.use(errorHandler);

// // Start Server
// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => {
//   console.log(`🚀 Server running on http://localhost:${PORT}`);
// });






// // backend/server.js
// const express = require("express");
// const cors = require("cors");
// const path = require("path");
// require("dotenv").config();

// // Fail fast: never run with a missing or weak secret
// if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
//   console.error("JWT_SECRET is missing or too short in backend/.env");
//   process.exit(1);
// }

// // Import DB (This triggers your database.js)
// const db = require("./config/database");

// // Import Middleware
// const { notFound, errorHandler } = require("./middleware/errorHandler");

// // Import Routes
// const authRoutes = require("./routes/authRoutes");
// const menuRoutes = require("./routes/menuRoutes");
// const vipRoutes = require("./routes/vipRoutes");
// const tableRoutes = require("./routes/tableRoutes");
// const orderRoutes = require("./routes/orderRoutes");
// const kitchenRoutes = require("./routes/kitchenRoutes");
// const restaurantRoutes = require("./routes/restaurantRoutes");

// // Users & Roles management
// const userRoutes = require("./routes/userRoutes");
// const roleRoutes = require("./routes/roleRoutes");

// // Cashier area
// const invoiceRoutes = require("./routes/invoiceRoutes");
// const paymentRoutes = require("./routes/paymentRoutes");
// const paymentAccountRoutes = require("./routes/paymentAccountRoutes");
// const refundRoutes = require("./routes/refundRoutes");
// const reportRoutes = require("./routes/reportRoutes");
// const cashSessionRoutes = require("./routes/cashSessionRoutes");
// const customerRoutes = require("./routes/customerRoutes");
// const inventoryRoutes = require("./routes/inventoryRoutes");
// const supplierRoutes = require("./routes/supplierRoutes");
// const employeeRoutes = require("./routes/employeeRoutes");

// // Dashboards
// const dashboardRoutes = require("./routes/dashboardRoutes");

// const favoriteRoutes = require("./routes/favoriteRoutes");
// const addressRoutes = require("./routes/addressRoutes");
// const reservationRoutes = require("./routes/reservationRoutes");
// const deliveryRoutes = require("./routes/deliveryRoutes");

// const app = express();

// const allowedOrigins = [
//   "http://localhost:3000",
//   "http://localhost:3001",
//   "http://localhost:5173",
//   ...(process.env.CORS_ORIGIN
//     ? process.env.CORS_ORIGIN.split(",")
//         .map((o) => o.trim())
//         .filter(Boolean)
//     : []),
// ];

// // Middleware
// app.use(
//   cors({
//     origin(origin, callback) {
//       if (!origin || allowedOrigins.includes(origin)) {
//         return callback(null, true);
//       }
//       return callback(null, false);
//     },
//     credentials: true,
//     methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
//     allowedHeaders: ["Content-Type", "Authorization"],
//   }),
// );
// app.use(express.json());

// // Serve uploaded files (e.g., dish images) from backend/uploads
// app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// // Request logger
// app.use((req, res, next) => {
//   console.log(req.method, req.url);
//   next();
// });

// // Mount Routes
// app.use("/api/auth", authRoutes);
// app.use("/api/menu", menuRoutes);
// app.use("/api/vip", vipRoutes);
// app.use("/api/tables", tableRoutes);
// app.use("/api/orders", orderRoutes);
// app.use("/api/kitchen", kitchenRoutes);
// app.use("/api/inventory", inventoryRoutes);
// app.use("/api/employees", employeeRoutes);
// app.use("/api/favorites", favoriteRoutes);
// app.use("/api/restaurants", restaurantRoutes);
// app.use("/api/reservations", reservationRoutes);
// app.use("/api/users", userRoutes);
// app.use("/api/roles", roleRoutes);
// app.use("/api/deliveries", deliveryRoutes);

// // Cashier area
// app.use("/api/invoices", invoiceRoutes);
// app.use("/api/payments", paymentRoutes);
// app.use("/api/payment-accounts", paymentAccountRoutes);
// app.use("/api/refunds", refundRoutes);
// app.use("/api/reports", reportRoutes);
// app.use("/api/cash-sessions", cashSessionRoutes);
// app.use("/api/customers", customerRoutes);
// app.use("/api/addresses", addressRoutes);
// app.use("/api/suppliers", supplierRoutes);

// // Dashboards
// app.use("/api/dashboard", dashboardRoutes);

// // Health Check
// app.get("/health", (req, res) => {
//   res.json({ status: "OK", message: "Restaurant API is running" });
// });

// // Error Handling Middleware (must stay AFTER all the routes)
// app.use(notFound);
// app.use(errorHandler);

// // Start Server
// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => {
//   console.log(`🚀 Server running on http://localhost:${PORT}`);
// });




// backend/server.js
const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

// Fail fast: never run with a missing or weak secret
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error("JWT_SECRET is missing or too short in backend/.env");
  process.exit(1);
}

// Import DB (This triggers your database.js)
const db = require("./config/database");

// Import Middleware
const { notFound, errorHandler } = require("./middleware/errorHandler");

// Import Routes
const authRoutes = require("./routes/authRoutes");
const menuRoutes = require("./routes/menuRoutes");
const vipRoutes = require("./routes/vipRoutes");
const tableRoutes = require("./routes/tableRoutes");
const orderRoutes = require("./routes/orderRoutes");
const kitchenRoutes = require("./routes/kitchenRoutes");
const restaurantRoutes = require("./routes/restaurantRoutes");

// Users & Roles management
const userRoutes = require("./routes/userRoutes");
const roleRoutes = require("./routes/roleRoutes");

// Cashier area
const invoiceRoutes = require("./routes/invoiceRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const paymentAccountRoutes = require("./routes/paymentAccountRoutes");
const refundRoutes = require("./routes/refundRoutes");
const reportRoutes = require("./routes/reportRoutes");
const cashSessionRoutes = require("./routes/cashSessionRoutes");
const customerRoutes = require("./routes/customerRoutes");
const inventoryRoutes = require("./routes/inventoryRoutes");
const supplierRoutes = require("./routes/supplierRoutes");
const employeeRoutes = require("./routes/employeeRoutes");

// Dashboards
const dashboardRoutes = require("./routes/dashboardRoutes");

const favoriteRoutes = require("./routes/favoriteRoutes");
const addressRoutes = require("./routes/addressRoutes");
const reservationRoutes = require("./routes/reservationRoutes");
const deliveryRoutes = require("./routes/deliveryRoutes");

const app = express();

const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:3001",
  "http://localhost:5173",
  ...(process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(",")
        .map((o) => o.trim())
        .filter(Boolean)
    : []),
];

const corsOptions = {
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "Cache-Control",
    "Pragma",
    "Expires",
    "X-Requested-With",
  ],
};

// Middleware
app.use(cors(corsOptions));
app.options("*", cors(corsOptions));
app.use(express.json());

// Serve uploaded files (e.g., dish images) from backend/uploads
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Request logger
app.use((req, res, next) => {
  console.log(req.method, req.url);
  next();
});

// Mount Routes
app.use("/api/auth", authRoutes);
app.use("/api/menu", menuRoutes);
app.use("/api/vip", vipRoutes);
app.use("/api/tables", tableRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/kitchen", kitchenRoutes);
app.use("/api/inventory", inventoryRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/favorites", favoriteRoutes);
app.use("/api/restaurants", restaurantRoutes);
app.use("/api/reservations", reservationRoutes);
app.use("/api/users", userRoutes);
app.use("/api/roles", roleRoutes);
app.use("/api/deliveries", deliveryRoutes);

// Cashier area
app.use("/api/invoices", invoiceRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/payment-accounts", paymentAccountRoutes);
app.use("/api/refunds", refundRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/cash-sessions", cashSessionRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/addresses", addressRoutes);
app.use("/api/suppliers", supplierRoutes);

// Dashboards
app.use("/api/dashboard", dashboardRoutes);

// Health Check
app.get("/health", (req, res) => {
  res.json({ status: "OK", message: "Restaurant API is running" });
});

// Error Handling Middleware (must stay AFTER all the routes)
app.use(notFound);
app.use(errorHandler);

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});