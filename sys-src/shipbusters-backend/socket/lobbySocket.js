//Importiert Funktionen zur Spiellobby aus dem gameManager
const { createGame, joinGame, removePlayerFromGame } = require("../game/gameManager");

function lobbySocket(io) {
  io.on("connection", (socket) => {
    console.log("gSpieler verbunden:", socket.id);

    // Event zum Lobby erstellen
    socket.on("createGame", () => {
      const { gameId } = createGame(socket.id);
      socket.join(gameId);
      socket.emit("gameCreated", { gameId });
      console.log(`Neue Lobby erstellt: ${gameId}`);
    });

    // Event um zur Lobby beizutreten
    socket.on("joinGame", ({ gameId }) => {
      const result = joinGame(gameId, socket.id);
      if (result.success) {
        socket.join(gameId);
        io.to(gameId).emit("startGame", result.gameState);
        console.log(`Spieler ${socket.id} beigetreten zu ${gameId}`);
      } else {
        socket.emit("error", { message: result.message });
        console.log(`Fehler beim beitreten: ${result.message}`);
      }
    });

    // Event wenn ein Spieler die Verbindung trennt
    socket.on("disconnect", () => {
      const gameId = removePlayerFromGame(socket.id);
      if (gameId) {
        socket.to(gameId).emit("playerLeft", { socketId: socket.id });
        console.log(`Spieler ${socket.id} hat Lobby ${gameId} verlassen`);
      }
    });
  });
}

module.exports = lobbySocket;
