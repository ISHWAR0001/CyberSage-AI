const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const errorHandler = require("./middleware/errorHandler");

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);
app.use(helmet());
app.use(morgan("dev"));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(cookieParser());

const authRoutes = require("./routes/authRoutes");

app.use("/api/v1/auth", authRoutes);

app.use(errorHandler);

app.get("/", (req, res) => {
  res.json({
    message: "CyberSage AI API Running",
  });
});

module.exports = app;
