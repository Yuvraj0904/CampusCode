import { io } from "socket.io-client";

const token =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2YTc3NGEwMjFhNjY2YjhjNzYzNGE1NWUiLCJlbWFpbCI6InRlc3QxMjM0QGV4YW1wbGUuY29tIiwiaWF0IjoxNzg2MjgyODg3LCJleHAiOjE3ODY4ODc2ODd9.DAsKoDe4Tnl4o1r4HnmBn37_4NIgEW1ZFYHgCF7aS5c";

const socket = io("http://localhost:3000", {
  auth: {
    token,
  },
});

socket.on("connect", () => {
  console.log("Connected to Socket.IO:", socket.id);
});

socket.on("connect_error", (error) => {
  console.log("Socket connection error:", error.message);
});

socket.on("notification", (notification) => {
  console.log("REAL-TIME NOTIFICATION RECEIVED:");
  console.log(notification);
});

socket.on("disconnect", () => {
  console.log("Disconnected from Socket.IO");
});
