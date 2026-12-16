import { useState, useRef, useEffect } from "react";

function ChallengePopup({ word, submit, challengeState, setChallengeState, sendChallenge }) {
    const [input, setInput] = useState("");
    const dialogRef = useRef(null);
    
    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        if (challengeState && !dialog.open) {
            dialog.showModal();
        }
        else {
            setInput("");
            setChallengeState("")
            dialog.close();
        }
    }, [challengeState]);

    return (
        <dialog ref={dialogRef}>
            {challengeState == "challengerConfirm" && (
                <div>
                    <p>Would you like to challenge this word?</p>
                    <p>The word so far is <b>{word}</b></p>
                    <div>
                        <button onClick={sendChallenge}>
                            Yes
                        </button>
                        <button onClick={() => setChallengeState("")}>
                            No
                        </button>
                    </div>
                </div>
            )}
            {challengeState == "challengerWaiting" && (
                <p>Waiting for opponent...</p>
            )}
            {challengeState == "challengedResponse" && (
                <div>
                    <p>Type your word</p>
                    <input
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
                        onClick={() =>
                            submit("challenge", input, "word")
                        }
                        disabled={!input}
                    >
                    Enter
                    </button>
                    <p>or</p>
                    <button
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