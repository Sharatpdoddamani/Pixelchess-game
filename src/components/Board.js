import React, { useEffect, useState } from "react";
import Square from "./Square";
import { Chess } from "chess.js";
import "../styles/Board.css";

const pieceImageMap = {
  p: "/assets/b_pawn.png",
  r: "/assets/b_rook.png",
  n: "/assets/b_knight.png",
  b: "/assets/b_bishop.png",
  q: "/assets/b_queen.png",
  k: "/assets/b_king.png",
  P: "/assets/w_pawn.png",
  R: "/assets/w_rook.png",
  N: "/assets/w_knight.png",
  B: "/assets/w_bishop.png",
  Q: "/assets/w_queen.png",
  K: "/assets/w_king.png",
};

const GAME_TYPES = {
  CLASSIC: { name: "Classic", time: null }, // Infinite time
  RAPID: { name: "Rapid", time: 600 }, // 10 minutes
  BULLET: { name: "Bullet", time: 120 }, // 2 minutes
};

export default function Board() {
  const [gameType, setGameType] = useState(null); // null means game type not selected yet
  const [chess, setChess] = useState(() => new Chess());
  const [selected, setSelected] = useState(null);
  const [position, setPosition] = useState(() => chess.board());
  const [moveHistory, setMoveHistory] = useState([]);
  const [isFlipped, setIsFlipped] = useState(false);
  const [status, setStatus] = useState("");
  const [validMoves, setValidMoves] = useState([]);
  const [promotionSquare, setPromotionSquare] = useState(null);
  const [whiteTime, setWhiteTime] = useState(null);
  const [blackTime, setBlackTime] = useState(null);
  const [activeTimer, setActiveTimer] = useState("w");

  // Initialize game when game type is selected
  const startGame = (type) => {
    const newChess = new Chess();
    setGameType(type);
    setChess(newChess);
    setPosition(newChess.board());
    setMoveHistory([]);
    setSelected(null);
    setValidMoves([]);
    setStatus("");
    setActiveTimer("w");
    
    if (type.time !== null) {
      setWhiteTime(type.time);
      setBlackTime(type.time);
    } else {
      setWhiteTime(null);
      setBlackTime(null);
    }
  };

  // Timers (only for timed games)
  useEffect(() => {
    // Don't run timer if classic mode (infinite time) or game type not selected
    if (!gameType || gameType.time === null) {
      return;
    }
    
    // Stop timer if game is over
    if (chess.isCheckmate() || chess.isDraw() || whiteTime === 0 || blackTime === 0) {
      return;
    }
    
    const timer = setInterval(() => {
      setWhiteTime((t) => (activeTimer === "w" ? Math.max(t - 1, 0) : t));
      setBlackTime((t) => (activeTimer === "b" ? Math.max(t - 1, 0) : t));
    }, 1000);
    return () => clearInterval(timer);
  }, [activeTimer, whiteTime, blackTime, chess, gameType]);

  useEffect(() => {
    if (!gameType) return;
    
    if (chess.isCheckmate()) {
      setStatus(`♟ Checkmate! ${chess.turn() === "w" ? "Black" : "White"} wins`);
    } else if (chess.isDraw()) {
      setStatus("🤝 Draw");
    }
    else if (gameType.time !== null && whiteTime === 0){
      setStatus("White Lost by time. Black Wins");
    }
    else if (gameType.time !== null && blackTime === 0){
      setStatus("Black Lost by time. White Wins");
    }
  }, [position, whiteTime, blackTime, chess, gameType]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const getSquareNotation = (row, col) => {
    const file = "abcdefgh"[col];
    const rank = 8 - row;
    return `${file}${rank}`;
  };

  const handleClick = (row, col) => {
    // Don't allow moves if game type not selected
    if (!gameType) {
      return;
    }
    
    // Don't allow moves if game is over (checkmate, draw, or time loss)
    const isTimeLoss = gameType.time !== null && (whiteTime === 0 || blackTime === 0);
    if (chess.isCheckmate() || chess.isDraw() || isTimeLoss) {
      return;
    }

    const square = getSquareNotation(row, col);
    const piece = chess.get(square);

    if (selected) {
      if (piece && piece.color === chess.turn()) {
        setSelected(square);
        const moves = chess.moves({ square, verbose: true });
        setValidMoves(moves.map((m) => m.to));
        return;
      }

      const moves = chess.moves({ square: selected, verbose: true });
      const move = moves.find((m) => m.to === square);

      if (move) {
        if (
          move.flags.includes("p") &&
          (move.promotion === "q" || move.promotion === "r" || move.promotion === "b" || move.promotion === "n")
        ) {
          setPromotionSquare({ from: move.from, to: move.to });
          return;
        }

        chess.move(move);
        afterMove();
      } else {
        setStatus("❌ Invalid move");
        setSelected(null);
        setValidMoves([]);
      }
    } else if (piece && piece.color === chess.turn()) {
      setSelected(square);
      const moves = chess.moves({ square, verbose: true });
      setValidMoves(moves.map((m) => m.to));
      setStatus("");
    }
  };

  const afterMove = () => {
    setPosition(chess.board());
    setMoveHistory(chess.history({ verbose: true }));
    setSelected(null);
    setValidMoves([]);
    setStatus("");
    setActiveTimer(chess.turn());
  };

  const handlePromotion = (piece) => {
    const move = chess.move({
      from: promotionSquare.from,
      to: promotionSquare.to,
      promotion: piece,
    });

    if (move) {
      afterMove();
    } else {
      setStatus("❌ Invalid promotion");
    }

    setPromotionSquare(null);
  };

  const handleUndo = () => {
    chess.undo();
    setPosition(chess.board());
    setMoveHistory(chess.history({ verbose: true }));
    setSelected(null);
    setValidMoves([]);
    setStatus("");
    setActiveTimer(chess.turn());
  };

  const renderBoard = () => {
    const board = isFlipped ? [...position].reverse() : position;

    return board.map((row, rowIndex) =>
      (isFlipped ? [...row].reverse() : row).map((square, colIndex) => {
        const actualRow = isFlipped ? 7 - rowIndex : rowIndex;
        const actualCol = isFlipped ? 7 - colIndex : colIndex;
        const notation = getSquareNotation(actualRow, actualCol);
        const piece =
          square && pieceImageMap[square.color === "w" ? square.type.toUpperCase() : square.type];
        const isValidMove = validMoves.includes(notation);
        const isSelected = selected === notation;

        return (
          <Square
            key={notation}
            row={actualRow}
            col={actualCol}
            piece={piece}
            isValidMove={isValidMove}
            isSelected={isSelected}
            onClick={() => handleClick(actualRow, actualCol)}
          />
        );
      })
    );
  };

  // Show game type selection if not selected
  if (!gameType) {
    return (
      <div className="game-type-selection">
        <h2>Choose Game Type</h2>
        <div className="game-type-buttons">
          <button onClick={() => startGame(GAME_TYPES.CLASSIC)} className="game-type-btn">
            <h3>♟ Classic</h3>
            <p>Infinite Time</p>
          </button>
          <button onClick={() => startGame(GAME_TYPES.RAPID)} className="game-type-btn">
            <h3>⚡ Rapid</h3>
            <p>10 minutes</p>
          </button>
          <button onClick={() => startGame(GAME_TYPES.BULLET)} className="game-type-btn">
            <h3>💨 Bullet</h3>
            <p>2 minutes</p>
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="top-bar">
        <div className="game-info">
          <div className="game-type-display">Mode: {gameType.name}</div>
          <button onClick={() => setGameType(null)} className="new-game-btn">🆕 New Game</button>
        </div>
        <button onClick={() => setIsFlipped(!isFlipped)}>🔄 Flip Board</button>
        <button onClick={handleUndo}>↩️ Undo</button>
        <div className="turn-indicator">Turn: {chess.turn() === "w" ? "White" : "Black"}</div>
        {status && <div className="status">{status}</div>}
        {gameType.time !== null && (
          <div className="timers">
            <div>♔ White: {formatTime(whiteTime)}</div>
            <div>♚ Black: {formatTime(blackTime)}</div>
          </div>
        )}
      </div>

      <div className="board">{renderBoard()}</div>

      {promotionSquare && (
        <div className="promotion-dialog">
          <p>Choose promotion piece:</p>
          {["q", "r", "b", "n"].map((p) => (
            <img
              key={p}
              src={pieceImageMap[chess.turn() === "w" ? p.toUpperCase() : p]}
              alt={p}
              onClick={() => handlePromotion(p)}
              className="promotion-piece"
            />
          ))}
        </div>
      )}

      <div className="history">
        <h3>Move History</h3>
        <ol>
          {moveHistory.map((move, idx) => (
            <li key={idx}>
              {Math.floor(idx / 2) + 1}.
              {move.color === "w" ? ` ♙ ${move.san}` : ` ♟ ${move.san}`}
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}
