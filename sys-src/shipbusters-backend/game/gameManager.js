const games = new Map();

function generateShortId(length = 6) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let id = '';
  for (let i = 0; i < length; i++) {
    id += chars[Math.floor(Math.random() * chars.length)];
  }
  return id;
}

function createGame(socketId) {
  const gameId = generateShortId();
  games.set(gameId, {
    gameId,
    players: [socketId],
    status: "waiting"
  });
  return { gameId };
}

function joinGame(gameId, socketId) {
  const game = games.get(gameId);
  if (!game) return { success: false, message: "Spiel nicht gefunden." };
  if (game.players.length >= 2) return { success: false, message: "Spiel ist voll." };
  if (game.players.includes(socketId)) return { success: false, message: "Spieler bereits im Spiel." };

  game.players.push(socketId);
  game.status = "playing";
  return { success: true, gameState: game };
}

function removePlayerFromGame(socketId) {
  for (const [gameId, game] of games) {
    if (game.players.includes(socketId)) {

      game.players = game.players.filter(id => id !== socketId);

      if (game.players.length === 0) {
        games.delete(gameId);
        console.log(`Lobby ${gameId} gelöscht (leer)`);
      }

      return gameId;
    }
  }
  return null;
}

function getGame(gameId) {
  return games.get(gameId);
}

module.exports = {
  games,
  getGame,  
  createGame,
  joinGame,
  removePlayerFromGame
};
