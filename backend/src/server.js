const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const errorHandler = require("./middleware/errorHandler");
const trustedDeviceRoutes = require("./routes/trustedDeviceRoutes");
const assistantRoutes = require("./routes/assistantRoutes");
const scannerRoutes = require("./routes/scannerRoutes");
const reportsRoutes = require("./routes/reportsRoutes");
const threatIntelligenceRoutes = require("./routes/threatIntelligenceRoutes");
const newsRoutes = require("./routes/newsRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const app = express();

app.set("trust proxy", 1);

const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim());

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  }),
);
app.use(helmet());
app.use(morgan("dev"));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(cookieParser());

const authRoutes = require("./routes/authRoutes");
const settingsRoutes = require("./routes/settingsRoutes");

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/settings", settingsRoutes);
app.use("/api/v1/dashboard", dashboardRoutes);
app.use("/api/v1/trusted-devices", trustedDeviceRoutes);
app.use("/api/v1/assistant", assistantRoutes);
app.use("/api/v1/scanner", scannerRoutes);
app.use("/api/v1/reports", reportsRoutes);
app.use("/api/v1/threat-intelligence", threatIntelligenceRoutes);
app.use("/api/v1/news", newsRoutes);

app.use(errorHandler);

app.get("/", (req, res) => {
  res.json({
    message: "CyberSage AI API Running",
  });
});

module.exports = app;
