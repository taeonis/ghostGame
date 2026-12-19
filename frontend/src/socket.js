import { io } from "socket.io-client";

const socket = io("http://localhost:5001", {
    autoConnect: false,
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    transports: ["websocket"]
});

export default socket;