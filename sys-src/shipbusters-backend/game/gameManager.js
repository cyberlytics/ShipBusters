const games = new Map();

// Funktion um eine ID zu generieren
function generateShortId(length = 6) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let id = '';
  for (let i = 0; i < length; i++) {
    id += chars[Math.floor(Math.random() * chars.length)];
  }
  return id;
}

// Funktion um eine Lobby zu erstellen
function createGame(socketId) {
  const gameId = generateShortId();
  games.set(gameId, {
    gameId,
    players: [socketId],
    status: "waiting",
    fields: {},
    readyPlayers: new Set()
  });
  console.log(`Spiel ${gameId} erstellt von Spieler ${socketId}`);
  return { gameId };
}

// Funktion um einer Lobby beizutreten
function joinGame(gameId, socketId) {
  const game = games.get(gameId);
  if (!game) {
    console.log(`Spieler ${socketId} konnte das Spiel ${gameId} nicht finden`);
    return { success: false, message: "Spiel nicht gefunden." };
  }
  if (game.players.length >= 2) {
    console.log(`Spiel ${gameId} ist voll. Spieler ${socketId} kann nicht beitreten.`);
    return { success: false, message: "Spiel ist voll." };
  }
  if (game.players.includes(socketId)) {
    console.log(`SPieler ${socketId} ist bereits in Spiel ${gameId}`);
    return { success: false, message: "Spieler bereits im Spiel." };
  }

  game.players.push(socketId);
  game.status = "playing";
  console.log(`Spieler ${socketId} ist Spiel ${gameId} beigetreten. Spieler: ${game.players.join(", ")}`);
  return { success: true, gameState: game };
}

// Funktion um Spieler aus der Lobby zu entfernen (disconnect) & leere Lobby zu löschen
function removePlayerFromGame(socketId) {
  for (const [gameId, game] of games) {
    if (game.players.includes(socketId)) {
      game.players = game.players.filter(id => id !== socketId);
      console.log(`Spieler ${socketId} aus Spiel ${gameId} entfernt`);

      if (game.players.length === 0) {
        games.delete(gameId);
        console.log(`Spiel ${gameId} gelöscht (keine Spieler mehr)`);
      }

      return gameId;
    }
  }
  console.log(`Spieler ${socketId} war in keinem Spiel`);
  return null;
}

// Funktion zum aktuellen Spielzustand
function getGame(gameId) {
  const game = games.get(gameId);
  console.log(`Spielzustand für ${gameId} abgefragt`);
  return game;
}

// Funktion zum Spielfeld übermitteln
function submitField(gameId, socketId, field) {
  const game = games.get(gameId);
  if (!game) {
    console.log(`Kein Spiel mit ID ${gameId} gefunden für Spieler ${socketId}`);
    return { success: false, message: "Spiel nicht gefunden." };
  }

  game.fields = game.fields || {};
  game.ready = game.ready || new Set();

  game.fields[socketId] = field;
  game.ready.add(socketId);
  console.log(`Spieler ${socketId} hat sein Feld eingereicht in Spiel ${gameId}`);

  const allReady = game.ready.size === 2;
  if (allReady && !game.turn) {
    const [p1, p2] = game.players;
    game.turn = Math.random() < 0.5 ? p1 : p2;
    console.log(`Beide Spieler bereit. ${game.turn} beginnt das Spiel.`);
  }

  return {
    success: true,
    allReady,
    players: game.players,
    firstTurn: game.turn,
  };
}

// Funktion für einen Angriff
function attack(gameId, socketId, x, y) {
  const game = games.get(gameId);
  if (!game) {
    console.log(`Spiel ${gameId} nicht gefunden (Spieler ${socketId})`);
    return { success: false, message: "Spiel nicht gefunden." };
  }

  if (game.turn !== socketId) {
    console.log(`Nicht der Zug von ${socketId} in Spiel ${gameId}`);
    return { success: false, message: "Nicht dein Zug!" };
  }

  const opponentId = game.players.find(p => p !== socketId);
  const opponentField = game.fields?.[opponentId];
  if (!opponentField) {
    console.log(`Gegnerfeld nicht gefunden für Spieler ${opponentId} in Spiel ${gameId}`);
    return { success: false, message: "Gegner-Feld fehlt." };
  }

  const cell = opponentField[y]?.[x];
  if (cell === "X" || cell === "O") {
    console.log(`Feld [${x}, ${y}] wurde bereits angegriffen im Spiel ${gameId}`);
    return { success: false, message: "Dieses Feld wurde bereits angegriffen." };
  }

  const hit = cell === 1;
  opponentField[y][x] = hit ? "X" : "O";
  console.log(`Spieler ${socketId} greift Feld [${x}, ${y}] an – Treffer: ${hit}`);

  const remainingShips = opponentField.flat().filter(cell => cell === 1).length;
  const gameOver = remainingShips === 0;

  if (gameOver) {
    console.log(`Spiel ${gameId} ist vorbei. Gewinner: ${socketId}`);
    return {
      success: true,
      x, y, hit,
      gameOver: true,
      winner: socketId,
    };
  } else {
    game.turn = opponentId;
    console.log(`Nächster Zug: ${opponentId} in Spiel ${gameId}`);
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
