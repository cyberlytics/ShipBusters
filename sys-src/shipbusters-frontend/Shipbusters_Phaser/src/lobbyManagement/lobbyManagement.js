/*
import 
{ 
    createGame,
    joinGame
} from "../../../../shipbusters-backend/game/gameManager.js"
*/


document.addEventListener("DOMContentLoaded", () => {
    const lobbyCodeDisplay = document.getElementById("lobbyCode");
    const createLobbyButton = document.getElementById("createLobby");
    const joinLobbyButton = document.getElementById("joinLobby");
    const leaveLobbyButton = document.getElementById("leaveLobby");

    const createP = document.getElementById("create");
    const joinDiv = document.getElementById("join");

    createLobbyButton.addEventListener("click", () => {
        // lobbyCode aus Backend
        //const code = createGame(2);
        const code ="TEST"
        console.log(code)
        // code anzeigen
        lobbyCodeDisplay.textContent = code;
        lobbyCodeDisplay.style.visibility = "visible";

        // button soll versteckt werden
        createLobbyButton.style.visibility = "hidden";
    });

    joinLobbyButton.addEventListener("click", () => {
        // join lobby

        // hide create and join stuff
        createP.style.visibility = "hidden";
        joinDiv.style.visibility = "hidden";
        lobbyCodeDisplay.style.visibility = "hidden";
        // show leave button
        leaveLobbyButton.style.visibility="visible";
    });

    leaveLobbyButton.addEventListener("click", () => {
        // leave lobby

        // reset lobbyCode
        lobbyCodeDisplay.textContent = "";
        lobbyCodeDisplay.style.visibility = "visible";
        // reset createLobbyCode
        createLobbyButton.style.visibility = "visible";
        // change visibilities accordingly
        leaveLobbyButton.style.visibility = "hidden";
        joinDiv.style.visibility = "visible";
        createP.style.visibility = "visible";
    });
});