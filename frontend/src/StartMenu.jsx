 
import { useState } from "react";
import { Info, CirclePlus, SquareArrowRightEnter } from "lucide-react";
import socket from "./socket";
import "./StartMenu.css";
import Instructions from "./Instructions";
import { apiUrl } from "./config";

import xeno from "./assets/xeno.jpg";

// auto compete

function StartMenu() {
    const [inputCode, setInputCode] = useState("");
    const [error, setError] = useState("");
    const [showInstructions, setShowInstructions] = useState(false);

    async function createRoom() {
        try {
            const response = await fetch(apiUrl("/api/rooms"), {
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
            setError(error.message);
        }
    }

    async function joinRoom() {
        try {
            setError("");

            const response = await fetch(
                apiUrl(`/api/rooms/${inputCode.toUpperCase()}`)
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
        <div className="menu">
            <div className="menu-decoration decoration-left">
                <img src={xeno} />
            </div>

            <div className="menu-decoration decoration-right">
                <img src={xeno} />
            </div>

            <main className="menu-content">

                <div className="menu-logo">
                    <img src={xeno} alt="Ghost logo" />
                </div>

                <h1 className="menu-title">GHOST</h1>
                <p className="menu-subtitle">
                    DON'T COMPLETE THE WORD
                </p>

                <div className="menu-panel">

                    <button
                        className="how-to-play-button"
                        onClick={() => setShowInstructions(true)}
                    >
                        <Info className="how-to-play-icon"/> HOW TO PLAY
                    </button>

                    <button
                        className="create-button"
                        onClick={createRoom}
                    >
                        <CirclePlus className="create-icon"/> CREATE A ROOM
                    </button>

                    <div className="menu-divider">
                        <span>OR JOIN AN EXISTING ROOM</span>
                    </div>

                    <div className="join-section">
                        <input
                            className="room-input"
                            type="text"
                            placeholder="ROOM CODE"
                            value={inputCode}
                            maxLength={5}
                            onChange={(e) =>
                                setInputCode(e.target.value.toUpperCase())
                            }
                            onKeyDown={(e) => {
                                if (e.key === "Enter" && inputCode.length == 5) {
                                    joinRoom();
                                }
                            }}
                        />

                        <button
                            className="join-button"
                            onClick={joinRoom}
                            disabled={inputCode.length !== 5}
                        >
                            <SquareArrowRightEnter className="join-icon"/>
                            JOIN ROOM
                        </button>
                    </div>

                    {error && (
                        <p className="menu-error">{error}</p>
                    )}

                </div>

                <p className="menu-footer">
                    FOOTER TEXT
                </p>

            </main>
            {showInstructions && (
                <Instructions setShowInstructions={setShowInstructions}/>
            )}
        </div>
    );
}

export default StartMenu;
