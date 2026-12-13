import app from "./app";
import config from "./config";
import { initDb } from "./config/db";

const main = async () => {
  try {
    const port = config.port || 3000;
    await initDb();

    app.listen(port, () => {
      console.log(`Server is running on port ${port}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

main();