require("dotenv").config();

const express = require("express");
const path = require("path");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const connectDB = require("./config/db");

const contactRoutes = require("./routes/contactRoutes");
const quoteRoutes = require("./routes/quoteRoutes");
const bookingRoutes = require("./routes/bookingRoutes");

const app = express();
const PORT = process.env.PORT || 3000;

// Basic security and request parsing.
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json({ limit: "20kb" }));
app.use(express.urlencoded({ extended: true, limit: "20kb" }));

const formLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { message: "Too many requests. Please try again later." }
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "The White Hand Helpers API is running." });
});

app.use("/api/contacts", formLimiter, contactRoutes);
app.use("/api/quotes", formLimiter, quoteRoutes);
app.use("/api/bookings", formLimiter, bookingRoutes);

// Serve the frontend from the sibling frontend folder.
const frontendPath = path.join(__dirname, "..", "frontend");
app.use(express.static(frontendPath));

app.get("/", (req, res) => {
  res.sendFile(path.join(frontendPath, "index.html"));
});

// Unknown API route.
app.use("/api", (req, res) => {
  res.status(404).json({ message: "API route not found." });
});

// Central error handler.
app.use((error, req, res, next) => {
  console.error(error);
  if (error.name === "ValidationError") {
    return res.status(400).json({ message: "Please check the submitted information." });
  }
  if (error.name === "MongoServerError" && error.code === 11000) {
    return res.status(409).json({ message: "This record already exists." });
  }
  res.status(500).json({ message: "Server error. Please try again later." });
});

async function startServer() {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`The White Hand Helpers server is running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Unable to start server:", error.message);
    process.exit(1);
  }
}

startServer();
