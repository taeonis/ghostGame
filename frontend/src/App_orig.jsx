
import { useEffect, useState } from "react";
import "./App.css";

function App() {
    const [game, setGame] = useState(null);
    const [input, setInput] = useState("");
    const [finished, setFinished] = useState(false);

    async function getState() {
        const response = await fetch("/api/state");
        setGame(await response.json());
    }

    useEffect(() => {
        getState();
    }, []);

    async function handleAction(endpoint, value, key) {
        if (!value.trim()) return;

        const response = await fetch(`/api/${endpoint}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ [key]: value })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.error);
            return;
        }

        setGame(data.state);
        setInput("");

        if (data.round_over) {
            alert(data.message);

            if (confirm("Play another round?")) {
                const response = await fetch("/api/restart", {
                    method: "POST"
                });

                setGame(await response.json());
            } else {
                setFinished(true);
            }
        }
    }

    if (!game) return <p>Loading...</p>;

    return (
        <div className="container">
            <h1>GHOST</h1>

            <div className="scores">
                <p>Player 1: {game.points[1]}</p>
                <p>Player 2: {game.points[2]}</p>
            </div>

            <h2>Player {game.playernum}'s Turn</h2>

            <div className="word">
                {game.currentword || "Start the game"}
            </div>

            <input
                type="text"
                placeholder={
                    game.currentword
                        ? "Enter a letter or word..."
                        : "Enter first letter..."
                }
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                    if (e.key === "Enter" && !finished) {
                        handleAction("letter", input, "letter");
                    }
                }}
                disabled={finished}
            />

            <div className="buttons">
                <button
                    disabled={finished}
                    onClick={() =>
                        handleAction("letter", input, "letter")
                    }
                >
                    Add Letter
                </button>

                <button
                    disabled={finished || !game.currentword}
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

export default App;
