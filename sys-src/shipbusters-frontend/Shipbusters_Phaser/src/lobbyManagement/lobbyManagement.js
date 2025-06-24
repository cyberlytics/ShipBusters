document.addEventListener("DOMContentLoaded", () => {
    const lobbyCodeDisplay = document.getElementById("lobbyCode");
    const errorMsgDisplay = document.getElementById("errorMsg");
    const createLobbyButton = document.getElementById("createLobby");
    const joinLobbyButton = document.getElementById("joinLobby");
    const leaveLobbyButton = document.getElementById("leaveLobby");

    const lobbyCodeUserInput = document.getElementById("joinInput");

    const createP = document.getElementById("create");
    const joinDiv = document.getElementById("join");

    const socket = window.socket;//io("http://localhost:3000");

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
            errorMsgDisplay.style.visibility = "hidden";
            socket.emit("createGame");

            const { gameId } = await waitForSocketEvent(socket, "gameCreated");

            lobbyCodeDisplay.textContent = gameId;
            lobbyCodeDisplay.style.visibility = "visible";

            createLobbyButton.style.visibility = "hidden";

            leaveLobbyButton.style.visibility = "visible";
            joinDiv.style.visibility = "hidden";
        } catch (err) {
            let errMsg = "Fehler beim Lobby-Erstellen: " + err.message;
            errorMsgDisplay.textContent = errMsg;
            errorMsgDisplay.style.visibility = "visible";
            console.error(errMsg);
        }
    });

    joinLobbyButton.addEventListener("click", async () => {
        try {
            errorMsgDisplay.style.visibility = "hidden";

            let lobbyCodeStr = lobbyCodeUserInput.value;
            console.log(lobbyCodeStr);
            socket.emit("joinGame", { gameId: lobbyCodeStr });
            lobbyCodeDisplay.textContent = lobbyCodeStr;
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
                let errMsg = "Fehler beim Beitreten: " + result.data.message;
                errorMsgDisplay.textContent = errMsg;
                errorMsgDisplay.style.visibility = "visible";
                console.error(errMsg);
                return;
            }
            // Erfolg
            // reset lobbyCodeStr
            lobbyCodeStr = ""
            createP.style.visibility = "hidden";
            joinDiv.style.visibility = "hidden";
            lobbyCodeDisplay.style.visibility = "hidden";
            leaveLobbyButton.style.visibility = "visible";

        } catch (err) {
            let errMsg = "Fehler beim Joinen: " + err.message;
            errorMsgDisplay.textContent = errMsg;
            errorMsgDisplay.style.visibility = "visible";
            console.error(errMsg);
        }
    });

    leaveLobbyButton.addEventListener("click", () => {
        // falsch
        //socket.emit("disconnect");
        // richtig:
        socket.disconnect();
        lobbyCodeDisplay.textContent = "";
        lobbyCodeDisplay.style.visibility = "visible";
        createLobbyButton.style.visibility = "visible";
        leaveLobbyButton.style.visibility = "hidden";
        joinDiv.style.visibility = "visible";
        createP.style.visibility = "visible";
    });
});
