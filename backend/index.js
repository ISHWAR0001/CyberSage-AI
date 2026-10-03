require("dotenv").config();

const app = require("./src/server");
const connectDB = require("./src/config/db");

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`🚀 CyberSage API running on port ${PORT}`);
    });

  } catch (err) {
    console.error("Server Start Error:", err);
  }
};

startServer();