import { useEffect, useState } from "react";
import "./App.css";
import Game from "./Game.jsx";
import StartMenu from "./StartMenu.jsx";
import socket from "./socket";

function App() {
    const [screen, setScreen] = useState("menu");
    const [roomCode, setRoomCode] = useState("");
    const [playerCount, setPlayerCount] = useState(0);
    const [playerNum, setPlayerNum] = useState(null);

    useEffect(() => {
        function handleRoomJoined(data) {
            setRoomCode(data.room_code);
            setPlayerNum(data.player_number);
            setScreen("waiting");
        }

        function handlePlayerCount(data) {
            setPlayerCount(data.count);
            if (data.count == 2) {
                setScreen("play");
            }
        }

        socket.on("room_joined", handleRoomJoined);
        socket.on("player_count", handlePlayerCount);

        socket.connect();

        return () => {
            socket.off("room_joined", handleRoomJoined);
            socket.off("player_count", handlePlayerCount);
            socket.disconnect();
        };
    }, []);

    return (
        <>
            {screen === "menu" && (
                <StartMenu />
            )}

            {screen === "waiting" && (
                <div>
                    <h1>Waiting Room</h1>
                    <p>Room code: {roomCode}</p>
                    <p>Players: {playerCount}/2</p>
                    {playerCount < 2 ? (
                        <p>Waiting for another player...</p>
                    ) : (
                        <p>Both players connected.</p>
                    )}
                </div>
            )}

            {screen === "play" && (
                <Game roomCode={roomCode} playerNum={playerNum}/>
            )}
        </>
    );
}

export default App;