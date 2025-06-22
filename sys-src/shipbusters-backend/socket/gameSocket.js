// Importiere die Spiellogik aus dem gameManager
const { submitField, attack } = require("../game/gameManager");

function gameSocket(io) {
    io.on("connection", (socket) => {

        // Event zum Spielfield übermitteln
        socket.on("submitField", ({ gameId, field }) => {
            const result = submitField(gameId, socket.id, field);

            if (!result.success) {
                socket.emit("error", { message: result.message });
                return;
            }

            console.log(`Spieler ${socket.id} hat sein Feld übermittelt`);

            if (result.allReady) {
                const [first, second] = result.players;
                io.to(gameId).emit("matchReady", {
                    message: "Beide Spieler bereit",
                    firstPlayer: first,
                    secondPlayer: second,
                    currentTurn: result.firstTurn
                });
                console.log(`Match in Lobby ${gameId} startet!`);
            }
        });

        // Event für einen Angriff
        socket.on("attack", ({ gameId, x, y }) => {
            const result = attack(gameId, socket.id, x, y);

            if (!result.success) {
                socket.emit("error", { message: result.message });
                return;
            }

            io.to(gameId).emit("attackResult", {
                attackerId: socket.id,
                x: result.x,
                y: result.y,
                hit: result.hit,
                gameOver: result.gameOver,
                winner: result.winner,
                nextTurn: result.nextTurn
            });
            console.log(`Angriff in ${gameId}: ${socket.id} -> (${x}, ${y}) | ${result.hit ? "Treffer" : "Nicht Treffer"}`);
        });
    });
}

module.exports = gameSocket;
