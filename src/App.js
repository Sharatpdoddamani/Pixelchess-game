// src/App.js
import React, { useState } from "react";
import Board from "./components/Board";
import { Chess } from "chess.js";

const chess = new Chess();

function App() {
  const [game, setGame] = useState(chess);
  const [turn, setTurn] = useState("w");
  const [history, setHistory] = useState([]);
  const [flipped, setFlipped] = useState(false);

  const handleMove = (from, to) => {
    const move = game.move({ from, to, promotion: "q" });
    if (move) {
      setGame(new Chess(game.fen()));
      setTurn(game.turn());
      setHistory(game.history({ verbose: true }));
      setFlipped(!flipped);
    }
  };

  return (
    <div style={{ backgroundColor: "#1a1a1a", color: "#e0e0e0", minHeight: "100vh" }}>
      <h1 style={{ textAlign: "center", color: "#e0e0e0" }}>Pixel Chess</h1>
      <Board position={game.board()} onMove={handleMove} flipped={flipped} />
      <div style={{ textAlign: "center", marginTop: 20, color: "#e0e0e0" }}>
        <h3 style={{ color: "#e0e0e0" }}>Turn: {turn === "w" ? "White" : "Black"}</h3>
        <h4 style={{ color: "#e0e0e0" }}>Move History:</h4>
        <ol style={{ display: "inline-block", textAlign: "left", color: "#e0e0e0" }}>
          {history.map((move, i) => (
            <li key={i} style={{ color: "#e0e0e0" }}>{`${move.color === "w" ? "White" : "Black"}: ${
              move.san
            }`}</li>
          ))}
        </ol>
      </div>
    </div>
  );
}

export default App;
