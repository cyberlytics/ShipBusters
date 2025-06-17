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
    status: "waiting",
    fields: {},
    readyPlayers: new Set()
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

function submitField(gameId, socketId, field) {
  const game = games.get(gameId);
  if (!game) return { success: false, message: "Spiel nicht gefunden." };

  game.fields = game.fields || {};
  game.ready = game.ready || new Set();

  game.fields[socketId] = field;
  game.ready.add(socketId);

  const allReady = game.ready.size === 2;
  if (allReady && !game.turn) {
    const [p1, p2] = game.players;
    game.turn = Math.random() < 0.5 ? p1 : p2;
  }

  return {
    success: true,
    allReady,
    players: game.players,
    firstTurn: game.turn,
  };
}

function attack(gameId, socketId, x, y) {
  const game = games.get(gameId);
  if (!game) return { success: false, message: "Spiel nicht gefunden." };

  if (game.turn !== socketId) {
    return { success: false, message: "Nicht dein Zug!" };
  }

  const opponentId = game.players.find(p => p !== socketId);
  const opponentField = game.fields?.[opponentId];
  if (!opponentField) return { success: false, message: "Gegner-Feld fehlt." };

  const cell = opponentField[y]?.[x];
  if (cell === "X" || cell === "O") {
    return { success: false, message: "Dieses Feld wurde bereits angegriffen." };
  }

  const hit = cell === 1;
  opponentField[y][x] = hit ? "X" : "O";

  const remainingShips = opponentField.flat().filter(cell => cell === 1).length;
  const gameOver = remainingShips === 0;

  if (gameOver) {
    return {
      success: true,
      x, y, hit,
      gameOver: true,
      winner: socketId,
    };
  } else {
    game.turn = opponentId;
    return {
      success: true,
      x, y, hit,
      gameOver: false,
      nextTurn: opponentId,
    };
  }
}

module.exports = {
  games,
  getGame,
  createGame,
  joinGame,
  removePlayerFromGame,
  submitField,
  attack
};
