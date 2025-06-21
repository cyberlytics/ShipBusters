const {
  games,
  getGame,
  createGame,
  joinGame,
  removePlayerFromGame,
  submitField,
  attack
} = require("../game/gameManager");

function createDummyField() {
  const field = Array(10).fill(null).map(() => Array(10).fill(0));

  field[2][2] = 1;
  field[2][3] = 1;
  field[2][4] = 1;

  return field;
}

describe("Lobby-System", () => {
    const hostId = "host123";
    const playerId = "player123";

    beforeEach(() => {
        games.clear();
    });

    test("Neue Lobby erstellen", () => {
        const { gameId } = createGame(hostId);
        expect(games.has(gameId)).toBe(true);
        expect(games.get(gameId).players).toContain(hostId);
    });

    test("Spieler hinzufügen", () => {
        const { gameId } = createGame(hostId);
        const { success } = joinGame(gameId, playerId);
        expect(success).toBe(true);
        expect(games.get(gameId).players).toContain(playerId);
    });

    test("Ein Spieler trennt die Verbindung, Lobby wird gelöscht wenn leer", () => {
        const { gameId } = createGame(hostId);
        const result = removePlayerFromGame(hostId);
        expect(result).toBe(gameId);
        expect(games.has(gameId)).toBe(false);
    });

    test("getGame liefert Lobby zurück", () => {
        const { gameId } = createGame(hostId);
        const game = getGame(gameId);
        expect(game).toBeDefined();
        expect(game.players).toContain(hostId);
    });

    test("Verhindert Beitritt in eine volle Lobby", () => {
        const hostId = "host123";
        const player1Id = "player1";
        const player2Id = "player2";

        const { gameId } = createGame(hostId);

        joinGame(gameId, player1Id);
        const result = joinGame(gameId, player2Id);

        expect(result.success).toBe(false);
        expect(result.message).toMatch(/voll/i);
    });


    test("Verhindert Beitritt zu einer nicht existierender Lobby", () => {
        const fakeGameId = "voidlobby";
        const playerId = "player";

        const result = joinGame(fakeGameId, playerId);

        expect(result.success).toBe(false);
        expect(result.message).toMatch(/nicht gefunden/i);
    });

    test("Verhindert das doppelte beitreten zur Lobby", () => {
        const hostId = "host456";

        const { gameId } = createGame(hostId);
        const result = joinGame(gameId, hostId);

        expect(result.success).toBe(false);
        expect(result.message).toMatch(/bereits im Spiel/i);
    });

    test("GameId wird mit richtiger Länge erstellt", () => {
        const {gameId} = createGame(hostId);
        expect(gameId).toHaveLength(6);
        expect(gameId).toMatch(/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/);
    });

    test("Mehrere GameIds sind eindeutig", () => {
        const gameIds = new Set();
        for (let i = 0; i < 100; i++) {
            const {gameId} = createGame(`host${i}`);
            gameIds.add(gameId);
        }
        expect(gameIds.size).toBe(100);
    })

    test("Spielstatus ändert sich von 'waiting' zu 'playing' beim Beitritt des zweiten Spielers", () => {
        const {gameId} = createGame(hostId);
        expect(games.get(gameId).status).toBe("waiting");
        
        joinGame(gameId, playerId);
        expect(games.get(gameId).status).toBe("playing");
    });

    test("Lobby bleibt bestehen, wenn nur ein Spieler die Verbindung trennt", () => {
        const { gameId } = createGame(hostId);
        joinGame(gameId, playerId);
        
        removePlayerFromGame(playerId);
        
        expect(games.has(gameId)).toBe(true);
        expect(games.get(gameId).players).not.toContain(playerId);
        expect(games.get(gameId).players).toContain(hostId);
    });

    test("removePlayerFromGame gibt null zurück, wenn Spieler in keinem Spiel ist", () => {
        const result = removePlayerFromGame("nonExistentPlayer");
        expect(result).toBeNull();
    });

    test("getGame gibt undefined zurück für nicht vorhandene GameId", () => {
        const game = getGame("nonExistentGame");
        expect(game).toBeUndefined();
    });
});

test("createGame erstellt ein neues Spiel mit dem Host als Spieler", () => {
  const { gameId } = createGame("host123");
  const game = getGame(gameId);

  expect(game).toBeDefined();
  expect(game.players).toEqual(["host123"]);
  expect(game.status).toBe("waiting");
});

test("joinGame erlaubt einem zweiten Spieler beizutreten", () => {
  const { gameId } = createGame("host123");
  const result = joinGame(gameId, "player456");

  expect(result.success).toBe(true);
  expect(result.gameState.players).toContain("player456");
  expect(getGame(gameId).status).toBe("playing");
});

test("joinGame schlägt fehl, wenn Spiel nicht existiert", () => {
  const result = joinGame("invalidGameId", "playerX");
  expect(result.success).toBe(false);
  expect(result.message).toMatch(/nicht gefunden/i);
});

test("joinGame schlägt fehl, wenn Spiel voll ist", () => {
  const { gameId } = createGame("host123");
  joinGame(gameId, "player456");
  const result = joinGame(gameId, "player789");

  expect(result.success).toBe(false);
  expect(result.message).toMatch(/voll/i);
});

test("joinGame schlägt fehl, wenn Spieler schon drin ist", () => {
  const { gameId } = createGame("host123");
  const result = joinGame(gameId, "host123");

  expect(result.success).toBe(false);
  expect(result.message).toMatch(/bereits im Spiel/i);
});

test("getGame liefert das korrekte Spiel zurück", () => {
  const { gameId } = createGame("host123");
  const game = getGame(gameId);

  expect(game).toBeDefined();
  expect(game.players).toContain("host123");
});

test("getGame gibt undefined zurück bei ungültiger GameId", () => {
  const game = getGame("notExisting");
  expect(game).toBeUndefined();
});

describe("attack", () => {
  const host = "host123";
  const player = "player456";
  let gameId;

  beforeEach(() => {
    games.clear();
    const created = createGame(host);
    gameId = created.gameId;
    joinGame(gameId, player);

    submitField(gameId, host, createDummyField());
    submitField(gameId, player, createDummyField());
  });

  test("Spieler kann erfolgreich ein leeres Feld angreifen", () => {
    const game = games.get(gameId);
    const attacker = game.turn;

    const result = attack(gameId, attacker, 0, 0);
    expect(result.success).toBe(true);
    expect(result.hit).toBe(false);
    expect(result.gameOver).toBe(false);
    expect(result.nextTurn).toBe(game.players.find(p => p !== attacker));
  });

  test("Spieler kann erfolgreich ein Schiff treffen", () => {
    const game = games.get(gameId);
    const attacker = game.turn;

    const result = attack(gameId, attacker, 2, 2);
    expect(result.success).toBe(true);
    expect(result.hit).toBe(true);
  });

  test("Spiel ist vorbei, wenn alle Schiffe versenkt sind", () => {
    const game = games.get(gameId);
    const attacker = game.turn;
    const opponent = game.players.find(p => p !== attacker);

    game.fields[opponent] = Array(5).fill(null).map(() => Array(5).fill(0));
    game.fields[opponent][2][2] = 1;

    const result = attack(gameId, attacker, 2, 2);
    expect(result.success).toBe(true);
    expect(result.hit).toBe(true);
    expect(result.gameOver).toBe(true);
    expect(result.winner).toBe(attacker);
  });

  test("Spieler kann nicht angreifen, wenn er nicht am Zug ist", () => {
    const game = games.get(gameId);
    const notYourTurn = game.players.find(p => p !== game.turn);

    const result = attack(gameId, notYourTurn, 1, 1);
    expect(result.success).toBe(false);
    expect(result.message).toMatch(/nicht dein Zug/i);
  });

  test("Angriff auf ungültiges Spiel schlägt fehl", () => {
    const result = attack("invalidId", "somePlayer", 0, 0);
    expect(result.success).toBe(false);
    expect(result.message).toMatch(/nicht gefunden/i);
  });

});
