
import { useEffect, useRef, useState } from "react";
import "./Game.css";
import socket from "./socket"
import { apiUrl } from "./config";
import GameOver from "./GameOver";
import ChallengePopup from "./ChallengePopup";
import { AlarmClock, Timer } from "lucide-react";

function Game({ roomCode, playerNum, onLeave, playerCount }) {
    const [game, setGame] = useState(null);
    const [input, setInput] = useState("");
    const [finished, setFinished] = useState(false);
    const [winner, setWinner] = useState(null);
    const [challengeState, setChallengeState] = useState("")
    const [challengeWord, setChallengeWord] = useState(null);
    const [timeRemaining, setTimeRemaining] = useState(20);

    const inputRef = useRef(null);

    const isMyTurn = game?.current_player === playerNum;

    async function getState() {
        const response = await fetch(apiUrl(`/api/rooms/${roomCode}/state`));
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

        function handleTimerUpdate(data) {
            setTimeRemaining(data.remaining)
        }
        
        socket.on("game_update", handleGameUpdateData);

        socket.on("challenge", handleChallenge);

        socket.on("timer_update", handleTimerUpdate);

        return () => {
            socket.off("game_update", handleGameUpdateData);
            socket.off("challenge", handleChallenge);
            socket.off("timer_update", handleTimerUpdate);
        };
    }, []);


    function sendChallenge() {
        setChallengeState("challengerWaiting");
        socket.emit("challenge", {
            "room_code": roomCode,
            "challenger": playerNum,
        });
        socket.emit("reset_timer", {
            "room_code": roomCode
        })
    }

    async function handleAction(endpoint, value, key) {
        if (!value.trim()) return;

        const response = await fetch(apiUrl(`/api/rooms/${roomCode}/${endpoint}`), {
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
        <div className="container2">
            <GameOver 
                game={game} 
                playerNum={playerNum} 
                winner={winner} 
                roomCode={roomCode} 
                challengeWord={challengeWord} 
                onLeave={onLeave} 
                playerCount={playerCount}
            />
        </div>
    );

    return (
        <div className="container">
            <h1>GHOST</h1>

            <div className="scores">
                <p>You: {playerNum == 1 ? game.points[1] : game.points[2]}</p>
                <p>Opponent: {playerNum == 1 ? game.points[2] : game.points[1]}</p>
            </div>

            {isMyTurn 
                ? <h2>Your Turn</h2>
                : <h2 className="waiting-text">Waiting for opponent</h2>
            }

            <div className="turn-timer">
                <AlarmClock 
                    className={`timer-icon ${timeRemaining <= 5 ? "shaking" : ""}`}
                />
                 <div className="timer-bar">
                    <div
                        className={`timer-progress ${timeRemaining <= 5 ? "low-time" : ""}`}
                        style={{ width: `${(timeRemaining / 20) * 100}%` }}
                    />
                </div>
            </div>
           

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
                timeRemaining={timeRemaining}
            />
        </div>
    );
}

export default Game;
