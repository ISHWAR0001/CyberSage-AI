const cron = require("node-cron");
const { syncNews } = require("./newsService");

let isSyncRunning = false;

const runNewsSync = async () => {
  if (isSyncRunning) {
    console.log("News sync already running. Skipping...");
    return;
  }

  isSyncRunning = true;

  try {
    await syncNews();
  } catch (error) {
    console.error("News scheduler error:", error.message);
  } finally {
    isSyncRunning = false;
  }
};

const startNewsScheduler = () => {
  console.log("CyberSage AI News Scheduler started.");

  // Fetch news once when scheduler starts.
  runNewsSync();

  // Automatically fetch news every 30 minutes.
  cron.schedule("*/30 * * * *", () => {
    runNewsSync();
  });
};

module.exports = { startNewsScheduler };
