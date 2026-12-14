
import { useEffect, useRef, useState } from "react";
import "./Game.css";
import socket from "./socket"
import GameOver from "./gameOver";

function Game({ roomCode, playerNum }) {
    const [game, setGame] = useState(null);
    const [input, setInput] = useState("");
    const [finished, setFinished] = useState(false);
    const [won, setWon] = useState(false);
    const inputRef = useRef(null);

    const isMyTurn = game?.current_player === playerNum;

    async function getState() {
        const response = await fetch(`/api/rooms/${roomCode}/state`);
        setGame(await response.json());
    }

    useEffect(() => {
        getState();
        inputRef.current?.focus();
    }, [roomCode]);

    useEffect(() => {
        if (isMyTurn) {
            inputRef.current?.focus();
        }
    }, [isMyTurn]);

    useEffect(() => {
        function handleGameUpdateData(data) {
            setGame(data.state);
            if (data.round_over) {
                if (data.winner == playerNum) {
                    setWon(true);
                }
                setFinished(true);
            }
            if (data.round_restarted) {
                setWon(false);
                setFinished(false);
                setInput("");
            }
        }
        
        socket.on("game_update", handleGameUpdateData);

        return () => {
            socket.off("game_update", handleGameUpdateData);
        };
    }, []);

    async function handleAction(endpoint, value, key) {
        if (!value.trim()) return;

        const response = await fetch(`/api/rooms/${roomCode}/${endpoint}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ 
                [key]: value,
                player_id: socket.id
            })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.error);
            return;
        }

        setGame(data.state);
        setInput("");

        if (data.round_over) {
            // alert(data.message);

            // if (confirm("Play another round?")) {
            //     const response = await fetch(`/api/rooms/${roomCode}/restart`, {
            //         method: "POST"
            //     });

            //     const newState = await response.json();

            //     setGame(newState);
            //     setInput("");
            //     setFinished(false);
            // } else {
            //     setFinished(true);
            // }
        }
    }

    if (!game) return <p>Loading...</p>;

    if (finished) return <GameOver game={game} won={won} roomCode={roomCode}/>;

    return (
        <div className="container">
            <h1>GHOST</h1>

            <div className="scores">
                <p>Player 1: {game.points[1]}</p>
                <p>Player 2: {game.points[2]}</p>
            </div>

            <h2>{isMyTurn ? "Your" : "Opponent's"} Turn</h2>

            <div className="word"> 
                {!game.current_word && !isMyTurn &&  (
                    <p>Waiting for the first letter...</p>
                )}
                {(game.current_word).split("").map((letter, index) => (
                    <div className="letter-tile" key={index}>
                        {letter}
                    </div>
                ))}

                {isMyTurn && ( 
                    <input
                        className="letter-tile letter-input"
                        type="text"
                        maxLength={1}
                        placeholder="?"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter" && !finished) {
                                handleAction("letter", input, "letter");
                            }
                        }}
                        disabled={finished}
                        ref={inputRef}
                    />
                )}

                {isMyTurn && ( 
                    <button className="letter-tile letter-return"
                        disabled={finished}
                        onClick={() =>
                            handleAction("letter", input, "letter")
                        }
                    >
                        ↩
                    </button>
                )}
            </div>
            <div className="buttons">
                <button
                    disabled={!isMyTurn || finished || !game.current_word}
                    onClick={() =>
                        handleAction("challenge", input, "word")
                    }
                >
                    Challenge
                </button>
            </div>
        </div>
    );
}

export default Game;
