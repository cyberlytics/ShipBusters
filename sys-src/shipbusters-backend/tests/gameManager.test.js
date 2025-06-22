const {
  games,
  getGame,
  createGame,
  joinGame,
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

    game.fields[opponent] = Array(10).fill(null).map(() => Array(10).fill(0));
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
