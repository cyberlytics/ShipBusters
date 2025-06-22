const gameSocket = require("../socket/gameSocket");
const { submitField, attack } = require("../game/gameManager");

jest.mock("../game/gameManager");

describe("gameSocket", () => {
  let mockSocket, mockIo;

  beforeEach(() => {
    mockSocket = {
      id: "socket123",
      emit: jest.fn(),
      on: jest.fn(),
    };

    mockIo = {
      on: jest.fn((event, callback) => callback(mockSocket)),
      to: jest.fn().mockReturnThis(),
      emit: jest.fn(),
    };

    gameSocket(mockIo);
  });

  test("submitField: sendet matchReady bei success + allReady", () => {
    submitField.mockReturnValue({
      success: true,
      allReady: true,
      players: ["p1", "p2"],
      firstTurn: "p1"
    });

    const field = [[0,0],[0,0]];

    const submitCallback = mockSocket.on.mock.calls.find(call => call[0] === "submitField")[1];
    submitCallback({ gameId: "game1", field });

    expect(submitField).toHaveBeenCalledWith("game1", "socket123", field);
    expect(mockIo.to).toHaveBeenCalledWith("game1");
    expect(mockIo.emit).toHaveBeenCalledWith("matchReady", expect.objectContaining({
      firstPlayer: "p1",
      secondPlayer: "p2",
      currentTurn: "p1"
    }));
  });

  test("submitField: sendet error bei Misserfolg", () => {
    submitField.mockReturnValue({
      success: false,
      message: "Ungültiges Feld"
    });

    const submitCallback = mockSocket.on.mock.calls.find(call => call[0] === "submitField")[1];
    submitCallback({ gameId: "game1", field: [] });

    expect(mockSocket.emit).toHaveBeenCalledWith("error", { message: "Ungültiges Feld" });
  });

  test("attack: sendet attackResult bei Treffer", () => {
    attack.mockReturnValue({
      success: true,
      x: 2,
      y: 2,
      hit: true,
      gameOver: false,
      nextTurn: "player456"
    });

    const attackCallback = mockSocket.on.mock.calls.find(call => call[0] === "attack")[1];
    attackCallback({ gameId: "game1", x: 2, y: 2 });

    expect(attack).toHaveBeenCalledWith("game1", "socket123", 2, 2);
    expect(mockIo.to).toHaveBeenCalledWith("game1");
    expect(mockIo.emit).toHaveBeenCalledWith("attackResult", expect.objectContaining({
      attackerId: "socket123",
      x: 2,
      y: 2,
      hit: true,
      gameOver: false,
      nextTurn: "player456"
    }));
  });

  test("attack: sendet error bei Fehler", () => {
    attack.mockReturnValue({
      success: false,
      message: "Nicht dein Zug!"
    });

    const attackCallback = mockSocket.on.mock.calls.find(call => call[0] === "attack")[1];
    attackCallback({ gameId: "game1", x: 1, y: 1 });

    expect(mockSocket.emit).toHaveBeenCalledWith("error", { message: "Nicht dein Zug!" });
  });
});
