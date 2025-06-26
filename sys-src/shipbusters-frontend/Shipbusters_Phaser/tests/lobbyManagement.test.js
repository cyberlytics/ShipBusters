/**
 * @jest-environment jsdom
 */

describe("Lobby Event Handling", () => {
    let createLobbyButton, joinLobbyButton, leaveLobbyButton;
    let lobbyCodeDisplay, errorMsgDisplay, lobbyCodeUserInput;
    let createP, joinDiv;
    let socket;

    beforeEach(() => {
        document.body.innerHTML = `
            <button id="createLobby"></button>
            <button id="joinLobby"></button>
            <button id="leaveLobby" style="visibility:hidden;"></button>
            <span id="lobbyCode" style="visibility:hidden;"></span>
            <div id="errorMsg" style="visibility:hidden;"></div>
            <input id="joinInput" />
            <p id="create" style="visibility:visible;"></p>
            <div id="join" style="visibility:visible;"></div>
        `;

        // Socket Mock
        socket = {
            emit: jest.fn(),
            once: jest.fn(),
            off: jest.fn()
        };

        window.socket = socket;

        jest.isolateModules(() => {
            require("../src/lobbyManagement/lobbyManagement");
        });

        // EventListener im lobbyManagement "starten"
        document.dispatchEvent(new Event("DOMContentLoaded"));

        createLobbyButton = document.getElementById("createLobby");
        joinLobbyButton = document.getElementById("joinLobby");
        leaveLobbyButton = document.getElementById("leaveLobby");
        lobbyCodeDisplay = document.getElementById("lobbyCode");
        errorMsgDisplay = document.getElementById("errorMsg");
        lobbyCodeUserInput = document.getElementById("joinInput");
        createP = document.getElementById("create");
        joinDiv = document.getElementById("join");
    });


    function simulateSocketResponse(eventName, data) {
        const listener = socket.once.mock.calls.find(call => call[0] === eventName);
        if (listener) {
            listener[1](data);
        }
    }

    test("should create a lobby and show lobby code", async () => {
        const gameId = "ABC123";

        setTimeout(() => simulateSocketResponse("gameCreated", { gameId }), 50);

        createLobbyButton.click();

        await new Promise(resolve => setTimeout(resolve, 100));

        expect(socket.emit).toHaveBeenCalledWith("createGame");
        expect(lobbyCodeDisplay.textContent).toBe(gameId);
        expect(lobbyCodeDisplay.style.visibility).toBe("visible");
        expect(createLobbyButton.style.visibility).toBe("hidden");
        expect(leaveLobbyButton.style.visibility).toBe("visible");
        expect(joinDiv.style.visibility).toBe("hidden");
    });

    test("should show error if create lobby times out", async () => {
        createLobbyButton.click();

        await new Promise(resolve => setTimeout(resolve, 1050));
        
        expect(errorMsgDisplay.textContent).toMatch(/Fehler beim Lobby-Erstellen/);
        expect(errorMsgDisplay.style.visibility).toBe("visible");
    });

    test("should join lobby successfully", async () => {
        const code = "JOIN123";
        lobbyCodeUserInput.value = code;

        setTimeout(() => simulateSocketResponse("startGame", { success: true }), 50);

        joinLobbyButton.click();

        await new Promise(resolve => setTimeout(resolve, 100));

        expect(socket.emit).toHaveBeenCalledWith("joinGame", { gameId: code });
        expect(lobbyCodeDisplay.textContent).toBe(code);
        expect(createP.style.visibility).toBe("hidden");
        expect(joinDiv.style.visibility).toBe("hidden");
        expect(leaveLobbyButton.style.visibility).toBe("visible");
    });

    test("should show error on join error", async () => {
        const code = "BAD123";
        lobbyCodeUserInput.value = code;

        setTimeout(() => simulateSocketResponse("error", { message: "Lobby nicht gefunden" }), 50);

        joinLobbyButton.click();

        await new Promise(resolve => setTimeout(resolve, 100));

        expect(errorMsgDisplay.textContent).toMatch(/Fehler beim Beitreten/);
        expect(errorMsgDisplay.style.visibility).toBe("visible");
    });

    test("should leave the lobby and reset UI", () => {
        leaveLobbyButton.click();

        expect(socket.emit).toHaveBeenCalledWith("quitLobby");
        expect(lobbyCodeDisplay.textContent).toBe("");
        expect(lobbyCodeDisplay.style.visibility).toBe("visible");
        expect(createLobbyButton.style.visibility).toBe("visible");
        expect(leaveLobbyButton.style.visibility).toBe("hidden");
        expect(joinDiv.style.visibility).toBe("visible");
        expect(createP.style.visibility).toBe("visible");
    });
});
