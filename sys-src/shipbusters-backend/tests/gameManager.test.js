const {
    createGame,
    joinGame,
    removePlayerFromGame,
    getGame,
    games
} = require("../game/gameManager");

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


});
