document.addEventListener("DOMContentLoaded", () => {
    const lobbyCodeDisplay = document.getElementById("lobbyCode");
    const createLobbyButton = document.getElementById("createLobby");
    const joinLobbyButton = document.getElementById("joinLobby");
    const leaveLobbyButton = document.getElementById("leaveLobby");

    const createP = document.getElementById("create");
    const joinDiv = document.getElementById("join");

    const socket = io("http://localhost:3000");

    // Helper-Funktion: Warte auf ein Socket-Event als Promise
    function waitForSocketEvent(socket, eventName, timeout = 10000) {
        return new Promise((resolve, reject) => {
            const timer = setTimeout(() => {
                socket.off(eventName, onEvent);
                reject(new Error(`Timeout: ${eventName} kam nicht innerhalb ${timeout}ms`));
            }, timeout);

            function onEvent(data) {
                clearTimeout(timer);
                resolve(data);
            }

            socket.once(eventName, onEvent);
        });
    }

    createLobbyButton.addEventListener("click", async () => {
        try {
            socket.emit("createGame");

            const { gameId } = await waitForSocketEvent(socket, "gameCreated");

            lobbyCodeDisplay.textContent = gameId;
            lobbyCodeDisplay.style.visibility = "visible";

            createLobbyButton.style.visibility = "hidden";
        } catch (err) {
            console.error("Fehler beim Lobby-Erstellen:", err.message);
        }
    });

    joinLobbyButton.addEventListener("click", async () => {
        try {
            let lobbyCodeStr = lobbyCodeDisplay.textContent;
            socket.emit("joinGame", {lobbyCodeStr});
            console.log(lobbyCodeDisplay.textContent);

            // markiere Events mit Typ
            const startGamePromise = waitForSocketEvent(socket, "startGame").then(data => ({
                type: "startGame",
                data
            }));

            const errorPromise = waitForSocketEvent(socket, "error").then(data => ({
                type: "error",
                data
            }));

            const result = await Promise.race([startGamePromise, errorPromise]);

            if (result.type === "error") {
                console.error("Fehler beim Beitreten ", result.data.retvalMessage);
                return;
            }

            // Erfolg
            createP.style.visibility = "hidden";
            joinDiv.style.visibility = "hidden";
            lobbyCodeDisplay.style.visibility = "hidden";
            leaveLobbyButton.style.visibility = "visible";

        } catch (err) {
            console.error("Fehler beim Joinen:", err.message);
        }
    });

    leaveLobbyButton.addEventListener("click", () => {
        socket.emit("disconnect");
        lobbyCodeDisplay.textContent = "";
        lobbyCodeDisplay.style.visibility = "visible";
        createLobbyButton.style.visibility = "visible";
        leaveLobbyButton.style.visibility = "hidden";
        joinDiv.style.visibility = "visible";
        createP.style.visibility = "visible";
    });
});
