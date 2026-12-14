
import { useEffect, useRef, useState } from "react";
import socket from "./socket"


function GameOver({ game, won, roomCode}) {
    const [ready, setReady] = useState(false);
    const [readyCount, setReadyCount] = useState(0);

    function handlePlayAgain() {
        setReady(true);

        socket.emit("play_again", {
            room_code: roomCode
        });
    }

    useEffect(() => {
         socket.on("players_ready", (data) => {
            setReadyCount(data.ready_count);
        });

        return () => {
            socket.off("players_ready");
        }
    }, []);

    return (
        <div className="container game-over">
            <h1>GHOST</h1>

            <h2>GAME OVER</h2>

            <p className="game-over-message">
                Game Over Message
            </p>

            <p>{won ? "You Won!" : "You Lost!"}</p>

            <div className="scores">
                <p>Player 1: {game.points[1]}</p>
                <p>Player 2: {game.points[2]}</p>
            </div>

            <button onClick={handlePlayAgain}>
                {ready ? "Waiting for opponent..." : "Play Again?"}
            </button>

            <p>{readyCount}/2 players ready</p>
        </div>
    );
}

export default GameOver;