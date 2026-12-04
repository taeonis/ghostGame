import { useEffect } from "react";

function StartMenu({ onPlay }) {
    return(
        <div>
            <h1>GHOST</h1>
            <button onClick={onPlay} color={"black"}>
                Create a room
            </button>
            <button onClick={onPlay} color={"black"}>
                Enter a room code
            </button>
        </div>
    );
}

export default StartMenu;