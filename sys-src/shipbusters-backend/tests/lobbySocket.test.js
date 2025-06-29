const io = require("socket.io");
const Client = require("socket.io-client");
const http = require("http");

const { games } = require("../game/gameManager");
const lobbySocket = require("../socket/lobbySocket");

let server, ioServer, port;
let client1, client2;

beforeAll((done) => {
  const httpServer = http.createServer();
  ioServer = new io.Server(httpServer);
  lobbySocket(ioServer);
  httpServer.listen(() => {
    port = httpServer.address().port;
    server = httpServer;
    done();
  });
});

afterEach(() => {
  if (client1?.connected) client1.disconnect();
  if (client2?.connected) client2.disconnect();
  games.clear(); 
});

afterAll((done) => {
  ioServer.close();
  server.close(done);
});

function getClient() {
  return Client.connect(`http://localhost:${port}`, {
    transports: ["websocket"],
    forceNew: true,
    reconnection: false,
  });
}

test("Client kann ein Spiel erstellen", (done) => {
  client1 = getClient();

  client1.on("connect", () => {
    client1.emit("createGame");
  });

  client1.on("gameCreated", ({ gameId }) => {
    expect(gameId).toBeDefined();
    expect(games.has(gameId)).toBe(true);
    done();
  });
});

test("Zweiter Client kann beitreten und Spiel startet", (done) => {
  client1 = getClient();

  client1.on("connect", () => {
    client1.emit("createGame");
  });

  client1.on("gameCreated", ({ gameId }) => {
    client2 = getClient();

    client2.on("connect", () => {
      client2.emit("joinGame", { gameId });
    });

    let counter = 0;
    const checkDone = () => {
      counter++;
      if (counter === 2) done();
    };

    client1.on("startGame", (gameState) => {
      expect(gameState.players.length).toBe(2);
      checkDone();
    });

    client2.on("startGame", (gameState) => {
      expect(gameState.players.length).toBe(2);
      checkDone();
    });
  });
});

test("Beitritt zu nicht existierender Lobby", (done) => {
  client1 = getClient();

  client1.on("connect", () => {
    client1.emit("joinGame", { gameId: "invalidID" });
  });

  client1.on("error", ({ message }) => {
    expect(message).toMatch(/nicht gefunden/i);
    done();
  });
});

test("Disconnect sendet playerLeft an verbleibenden Spieler", (done) => {
  client1 = getClient();

  client1.on("connect", () => {
    client1.emit("createGame");
  });

  client1.on("gameCreated", ({ gameId }) => {
    client2 = getClient();

    client2.on("connect", () => {
      client2.emit("joinGame", { gameId });
    });

    client2.on("startGame", () => {
      client2.emit("quitLobby"); 
    });

    client1.on("playerLeft", ({ socketId }) => {
      expect(socketId).toBeDefined();
      done();
    });
  });
});
