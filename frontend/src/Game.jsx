
import { useEffect, useRef, useState } from "react";
import "./Game.css";
import socket from "./socket"
import GameOver from "./GameOver";
import ChallengePopup from "./ChallengePopup";

function Game({ roomCode, playerNum, onLeave, playerCount }) {
    const [game, setGame] = useState(null);
    const [input, setInput] = useState("");
    const [finished, setFinished] = useState(false);
    const [winner, setWinner] = useState(null);
    const [challengeState, setChallengeState] = useState("")
    const [challengeWord, setChallengeWord] = useState(null);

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
                setWinner(data.winner);
                setFinished(true);
            }
            if (data.round_restarted) {
                setChallengeState("");
                setChallengeWord(null);
                setWinner(null);
                setFinished(false);
                setInput("");
            }
            if (data.word) {
                setChallengeWord(data.word);
            }
        }

        function handleChallenge(data) {
            if (data.challenger != playerNum) {
                setChallengeState("challengedResponse");
            }
        }
        
        socket.on("game_update", handleGameUpdateData);

        socket.on("challenge", handleChallenge);

        return () => {
            socket.off("game_update", handleGameUpdateData);
            socket.off("challenge", handleChallenge);
        };
    }, []);

    function sendChallenge() {
        setChallengeState("challengerWaiting");
        socket.emit("challenge", {
            "room_code": roomCode,
            "challenger": playerNum,
        });
    }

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

        if (endpoint == "challenge") {
            setChallengeState("");
        }
        setGame(data.state);
        setInput("");
    }

    if (!game) return <p>Loading...</p>;

    if (finished) return (
        <GameOver 
            game={game} 
            playerNum={playerNum} 
            winner={winner} 
            roomCode={roomCode} 
            challengeWord={challengeWord} 
            onLeave={onLeave} 
            playerCount={playerCount}
        />
    );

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
                    <p className="waiting-text">Waiting for the first letter</p>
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
                    onClick={() => setChallengeState("challengerConfirm")}
                >
                    Challenge
                </button>
            </div>

            <ChallengePopup 
                word={game.current_word} 
                submit={handleAction}
                challengeState={challengeState} 
                setChallengeState={setChallengeState}
                sendChallenge={() => sendChallenge()}
            />
        </div>
    );
}

export default Game;
