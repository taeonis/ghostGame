import { useState, useRef, useEffect } from "react";
import { AlarmClock } from "lucide-react";
import "./ChallengePopup.css"

function ChallengePopup({ word, submit, challengeState, setChallengeState, sendChallenge, timeRemaining }) {
    const [input, setInput] = useState("");
    const dialogRef = useRef(null);
    
    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        if (challengeState && !dialog.open) {
            dialog.showModal();
        }
        else if (!challengeState && dialog.open) {
            dialog.close();
            setInput("");
        }
    }, [challengeState]);

    return (
        <dialog className="challenge-dialog" ref={dialogRef}>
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
            {challengeState == "challengerConfirm" && (
                <div className="challenge-content">
                    <h2>Challenge?</h2>
                    <p>Would you like to challenge this word?</p>
                    <p className="challenge-word">"{word.toUpperCase()}"</p>

                    <div className="challenge-buttons">
                        <button className="challenge-yes" onClick={sendChallenge}>
                            Yes
                        </button>
                        <button className="challenge-no" onClick={() => setChallengeState("")}>
                            No
                        </button>
                    </div>
                </div>
            )}
            {challengeState == "challengerWaiting" && (
                <div className="challenge-content">
                    <h2>Challenge Sent</h2>
                    <p className="waiting-text">Waiting for opponent</p>
                </div>
            )}
            {challengeState == "challengedResponse" && (
                <div className="challenge-content">
                    <h2>You've been challenged!</h2>
                    <p>Enter a valid word beginning with:</p>
                    <div className="word"> 
                        {word.split("").map((letter, index) => (
                            <div className="letter-tile" key={index}>
                                {letter}
                            </div>
                        ))}
                    </div>
                    <div className="challenge-input-row">
                        <input
                            className="challenge-input"
                            type="text"
                            maxLength={50}
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                    submit("challenge", input, "word");
                                }
                            }}
                        />
                        <button
                            className="challenge-submit"
                            onClick={() =>
                                submit("challenge", input, "word")
                            }
                            disabled={!input}
                        >
                        ENTER
                        </button>
                    </div>
                    <p className="challenge-or">or</p>
                    <button
                        className="challenge-no-word"
                        onClick={() =>
                            submit("challenge", "!", "word")
                        }
                    >
                    I don't have a word
                    </button>
                </div>
            )}
        </dialog>
    );
}

export default ChallengePopup;