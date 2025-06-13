const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const lobbyRoutes = require("./routes/lobbyRoutes");
const lobbySocket = require("./socket/lobbySocket");
const gameSocket = require("./socket/gameSocket");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*"
  }
});

app.use("/", lobbyRoutes);

lobbySocket(io);
gameSocket(io);

server.listen(3000, () => {
  console.log("Server läuft auf http://localhost:3000");
});
