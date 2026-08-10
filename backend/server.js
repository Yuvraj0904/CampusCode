import dns from "node:dns";
dns.setServers(["1.1.1.1", "8.8.8.8"]);
import { createServer } from "node:http";
import { initializeSocket } from "./src/socket/socket.js";

import dotenv from "dotenv";
dotenv.config();

import app from "./src/app.js";
import connectDB from "./src/config/db.js";

const PORT = process.env.PORT || 3000;
const httpServer = createServer(app);

initializeSocket(httpServer);
const startServer = async () => {
  try {
    await connectDB();

   httpServer.listen(PORT, () => {
     console.log(`Server running on port ${PORT}`);
   });
  } catch (error) {
    console.error(error);
  }
};
startServer();
