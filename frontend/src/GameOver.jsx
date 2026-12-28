
import { useEffect, useState } from "react";
import socket from "./socket";
import { DoorOpen } from "lucide-react";
import DictionaryWidget from "./DictionaryWidget";
import "./GameOver.css";

function GameOver({ game, playerNum, winner, roomCode, challengeWord, onLeave, playerCount }) {
    const [ready, setReady] = useState(false);
    const [readyCount, setReadyCount] = useState(0);

    const won = winner === playerNum;
    const successfulChallenge =
        game.reason === "challenge" && winner === game.current_player;
    let displayedWord;
    if (game.reason === "completion") {
        displayedWord = game.current_word;
    } else if (game.reason == "challenge") {
        displayedWord = challengeWord;
    }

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

            {/* Header and result */}
            <div className="game-over-header">
                <h1 className="game-over-title">GHOST</h1>
                <h2 className="game-over-subtitle">GAME OVER</h2>

                <p className={`game-over-result ${won ? "won" : "lost"}`}>
                    {won ? "You won!" : "You lost!"}
                </p>

                <div className="game-over-reason">
                    {game.reason === "timeout" && (
                        <p>{won ? "Your opponent" : "You"} ran out of time.</p>
                    )}

                    {game.reason === "completion" && (
                        <p>
                            {won ? "Your opponent" : "You"} completed the word{" "}
                            <strong className="red">
                                "{game.current_word.toUpperCase()}"
                            </strong>.
                        </p>
                    )}

                    {game.reason === "challenge" && (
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
                                    <strong className="green">
                                        {challengeWord.toUpperCase()}.
                                    </strong>
                                </p>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {displayedWord && (
                <div className="game-over-word-section">
                    <h3 className="game-over-section-title">
                        THE WORD
                    </h3>

                    <div className="game-over-word">
                        {displayedWord.split("").map((letter, index) => (
                            <div className="letter-tile" key={index}>
                                {letter}
                            </div>
                        ))}
                    </div>
                    <DictionaryWidget word={displayedWord} />
                </div>
            )}

            {/* Final scores */}
            <div className="game-over-scores">
                <h3>FINAL SCORES</h3>

                <div className="game-over-score-row">
                    <span>YOU</span>
                    <strong>
                        {playerNum === 1
                            ? game.points[1]
                            : game.points[2]}
                    </strong>
                </div>

                <div className="game-over-score-row">
                    <span>OPPONENT</span>
                    <strong>
                        {playerNum === 1
                            ? game.points[2]
                            : game.points[1]}
                    </strong>
                </div>
            </div>

            {/* Actions */}
            <div className="game-over-actions">
                <button
                    className="game-over-button"
                    onClick={handlePlayAgain}
                    disabled={ready || playerCount < 2}
                >
                    {playerCount < 2
                        ? "OPPONENT LEFT"
                        : ready
                            ? "WAITING FOR OPPONENT..."
                            : "PLAY AGAIN?"
                    }
                </button>

                {playerCount === 2 && (
                    <p className="game-over-ready">
                        {readyCount}/2 players ready
                    </p>
                )}

                <button
                    className="game-over-leave"
                    onClick={onLeave}
                >
                    <DoorOpen className="leave-icon" />
                    Leave Game
                </button>
            </div>
        </div>
    );
}

export default GameOver;
