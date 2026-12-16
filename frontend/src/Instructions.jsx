import "./Instructions.css"

function Instructions({ setShowInstructions }) {
    return (
        <div
            className="instructions-overlay"
            onClick={() => setShowInstructions(false)}
        >
            <div
                className="instructions-popup"
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    className="instructions-close"
                    onClick={() => setShowInstructions(false)}
                >
                    ×
                </button>

                <h2>HOW TO PLAY</h2>

                <div className="instructions-content">
                    <h3>1. Take Turns</h3>
                    <p>
                        Players alternate adding one letter to the current
                        word fragment.
                    </p>

                    <h3>2. Don't Complete a Word</h3>
                    <p>
                        Avoid completing a valid word with at least four
                        letters. Completing one means you lose the round.
                    </p>

                    <h3>3. Challenge Your Opponent</h3>
                    <p>
                        If you think your opponent cannot form a valid word
                        from the current fragment, challenge them.
                    </p>

                    <h3>4. Win the Round</h3>
                    <p>
                        If your opponent cannot provide a valid word,
                        you win the round. Otherwise, you lose.
                    </p>
                </div>

                <button
                    className="instructions-done"
                    onClick={() => setShowInstructions(false)}
                >
                    GOT IT
                </button>
            </div>
        </div>
    )
}
export default Instructions;