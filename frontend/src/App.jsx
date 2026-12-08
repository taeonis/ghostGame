
import { useEffect, useState } from "react";
import "./App.css";
import Game from "./Game.jsx";
import StartMenu from "./startMenu.jsx";

function App() {
    const [screen, setScreen] = useState("menu");

    return (
        <>
        {screen == "menu" && (
            <StartMenu onPlay={() => setScreen("play")}/>
        )}

        {screen == "play" && (
            <Game />
        )}
        </>
    );
}

export default App;
