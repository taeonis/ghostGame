import { useEffect, useState } from "react";
import socket from "./socket";
import "./StartMenu.css"

import xeno from './assets/xeno.jpg';

function StartMenu({ onPlay }) {
    const [connected, setConnected] = useState(false);
    const [roomCode, setRoomCode] = useState("");
    const [inputCode, setInputCode] = useState("");
    const [error, setError] = useState("");


    async function createRoom() {
        try {
            const response = await fetch("http://localhost:5001/api/rooms", {
                method: "POST"
            });

            if (!response.ok) {
                throw new Error("Failed to create room.")
            }

            const data = await response.json();
            setRoomCode(data.room_code);
        } catch (error) {
            console.error("Room creation error: ", error);
        }
    };

    async function joinRoom() {
        try {
            setError("");

            const response = await fetch(
                `http://localhost:5001/api/rooms/${inputCode.toUpperCase()}`
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error)
            }

            console.log("Joined room: ", data.room_code);
        } catch (error) {
            setError(error.message);
        }
    };

    useEffect(() => {
        socket.connect();

        socket.on("connect", () => {
            console.log("Connected: ", socket.id);
            setConnected(true);
        });

        socket.on("connect_error", (error) => {
            console.log("Connection error:", error.message);
        });

        socket.on("disconnect", () => {
            console.log("Disconnected: ");
            setConnected(false);
        });

       return () => {
        socket.off("connect");
        socket.off("disconnect");
        socket.disconnect();
       }
    }, []);

    return(
        <div>
            <img className="logoImg" src={xeno} />

            <div>
                <button onClick={createRoom} color={"black"}>
                    Create a room
                </button>
                { roomCode && (
                    <p>Your room code: {roomCode}</p>
                )}
                
                <div>
                    <input
                        type="text"
                        placeholder="Enter a room code"
                        value={inputCode}
                        maxLength={5}
                        onChange={(e) => setInputCode(e.target.value.toUpperCase())}
                    />
                    <button onClick={joinRoom} color={"black"} disabled={!inputCode || inputCode.length != 5}>
                        Join Room
                    </button>
                </div>
            </div>
            
        </div>
    );
}

export default StartMenu;