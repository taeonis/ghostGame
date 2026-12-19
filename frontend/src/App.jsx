import { useEffect, useState } from "react";
import "./App.css";
import Game from "./Game.jsx";
import StartMenu from "./StartMenu.jsx";
import socket from "./socket";

import ChallengePopup from "./ChallengePopup.jsx";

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

    function handleLeave() {
        socket.emit("leave_room", {
            room_code: roomCode
        });

        setRoomCode("");
        setPlayerNum(null);
        setPlayerCount(0);
        setScreen("menu");
    }

    // return (
    //     <ChallengePopup
    //         word="GH"
    //         challengeState="challengedResponse"
    //         timeRemaining={15}
    //         submit={() => {}}
    //         setChallengeState={() => {}}
    //         sendChallenge={() => {}}
    //     />
    // )

    return (
        <>
            {screen === "menu" && (
                <StartMenu />
            )}

            {screen === "waiting" && (
                <div className="waiting-room">
                    <div className="waiting-content">
                        <h1 className="waiting-title">
                            WAITING ROOM
                        </h1>
                        <p className="room-code-label">
                            ROOM CODE: {roomCode}
                        </p>
                        <div className="room-code">
                            {roomCode}
                        </div>
                        <div className="player-count">
                            PLAYERS: <span>{playerCount}/2</span>
                        </div>
                        {playerCount < 2 ? (
                            <>
                                <div className="waiting-indicator">
                                    <span></span>
                                    <span></span>
                                    <span></span>
                                </div>
                                <p className="waiting-status">
                                    WAITING FOR ANOTHER PLAYER...
                                </p>
                            </>
                        ) : (
                            <p className="waiting-status">
                                BOTH PLAYERS CONNECTED.
                            </p>
                        )}
                        <button className="back-button" onClick={handleLeave}>
                            BACK
                        </button>
                    </div>
                </div>
            )}

            {screen === "play" && (
                <Game roomCode={roomCode} playerNum={playerNum} onLeave={handleLeave} playerCount={playerCount}/>
            )}
        </>
    );
}

export default App;