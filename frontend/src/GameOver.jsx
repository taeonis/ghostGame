
import { useEffect, useState } from "react";
import socket from "./socket";
import "./GameOver.css";

function GameOver({ game, playerNum, winner, roomCode, challengeWord, onLeave, playerCount }) {
    const [ready, setReady] = useState(false);
    const [readyCount, setReadyCount] = useState(0);

    const won = winner === playerNum;
    const successfulChallenge =
        challengeWord && winner === game.current_player;

    function handlePlayAgain() {
        if (ready) return;

        setReady(true);
        socket.emit("play_again", {
            room_code: roomCode
        });
    }

    useEffect(() => {
        function handlePlayersReady(data) {
            setReadyCount(data.ready_count);
        }

        socket.on("players_ready", handlePlayersReady);

        return () => {
            socket.off("players_ready", handlePlayersReady);
        };
    }, []);

    return (
        <div className="game-over">
            <h1 className="game-over-title">GHOST</h1>
            <h2 className="game-over-subtitle">GAME OVER</h2>

            <div className="game-over-word">
                {game.current_word.split("").map((letter, index) => (
                    <div className="letter-tile" key={index}>
                        {letter}
                    </div>
                ))}
            </div>

            <p className={`game-over-result ${won ? "won" : "lost"}`}>
                {won ? "You won!" : "You lost!"}
            </p>

            {!challengeWord && (
                <p>{won ? "They" : "You"} completed the word <strong>"{game.current_word}"</strong>.</p>
            )}

            {challengeWord && (
            <div className="game-over-challenge">
            
                {successfulChallenge ? (
                    <p>
                        {won
                            ? "Your challenge was successful! Your opponent couldn't come up with a word."
                            : "Your opponent successfully challenged you! You couldn't come up with a word."}
                    </p>
                ) : (
                    <p>
                        {won
                            ? "Your opponent's challenge was unsuccessful! You had the word "
                            : "Your challenge was unsuccessful! Your opponent had the word "}
                        <strong>{challengeWord}.</strong>
                    </p>
                )}
            </div>
        )}
        

            <div className="game-over-scores">
                <h3>FINAL SCORES</h3>

                <div className="game-over-score-row">
                    <span>Player 1</span>
                    <strong>{game.points[1]}</strong>
                </div>

                <div className="game-over-score-row">
                    <span>Player 2</span>
                    <strong>{game.points[2]}</strong>
                </div>
            </div>

            <div className="game-over-actions">
                <button
                    className="game-over-button"
                    onClick={handlePlayAgain}
                    disabled={ready || playerCount < 2}
                >
                    {playerCount < 2
                        ? "Opponent Left"
                        : ready
                            ? "WAITING FOR OPPONENT..."
                            : "PLAY AGAIN?"
                    }
                </button>
                
                {playerCount == 2 && (
                    <p className="game-over-ready">
                        {readyCount}/2 players ready
                    </p>
                )}

                <button
                    className="game-over-leave"
                    onClick={onLeave}
                >
                    <span className="leave-icon">🚪</span>
                    Leave Game
                </button>
            </div>
        </div>
    );
}

export default GameOver;
