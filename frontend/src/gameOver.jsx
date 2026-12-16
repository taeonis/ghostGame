
import { useEffect, useRef, useState } from "react";
import socket from "./socket"


function GameOver({ game, playerNum, winner, roomCode, challengeWord }) {
    const [ready, setReady] = useState(false);
    const [readyCount, setReadyCount] = useState(0);

    const successfulChallenge = challengeWord && winner == game.current_player;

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

            <p>{winner == playerNum ? "You Won!" : "You Lost!"}</p>

            {challengeWord && (
                <div>
                    {successfulChallenge ? 
                        <p>{winner == playerNum ? "Your" : "Their"} challenge was successful! {winner == playerNum ? "They" : "You"} didn't have a word in mind!</p>
                        :
                        <p>{winner == playerNum ? "Their" : "Your"} challenge was unsuccessful! {winner == playerNum ? "You" : "They"} were typing {challengeWord}</p>
                    }
                </div>
            )}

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