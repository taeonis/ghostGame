import { useState } from "react";
import socket from "./socket";
import "./StartMenu.css";

import xeno from "./assets/xeno.jpg";

function StartMenu() {
    const [inputCode, setInputCode] = useState("");
    const [error, setError] = useState("");

    async function createRoom() {
        try {
            const response = await fetch("http://localhost:5001/api/rooms", {
                method: "POST"
            });

            if (!response.ok) {
                throw new Error("Failed to create room.");
            }

            const data = await response.json();

            socket.emit("join_room", {
                room_code: data.room_code
            });
        } catch (error) {
            console.error("Room creation error:", error);
        }
    }

    async function joinRoom() {
        try {
            setError("");

            const response = await fetch(
                `http://localhost:5001/api/rooms/${inputCode.toUpperCase()}`
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error);
            }

            socket.emit("join_room", {
                room_code: data.room_code
            });
        } catch (error) {
            setError(error.message);
        }
    }

    return (
        <div>
            <img className="logoImg" src={xeno} />

            <div>
                <button onClick={createRoom}>
                    Create a room
                </button>

                <div>
                    <input
                        type="text"
                        placeholder="Enter a room code"
                        value={inputCode}
                        maxLength={5}
                        onChange={(e) =>
                            setInputCode(e.target.value.toUpperCase())
                        }
                    />

                    <button
                        onClick={joinRoom}
                        disabled={!inputCode || inputCode.length !== 5}
                    >
                        Join Room
                    </button>
                </div>

                {error && <p>{error}</p>}
            </div>
        </div>
    );
}

export default StartMenu;