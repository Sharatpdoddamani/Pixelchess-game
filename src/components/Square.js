import React from "react";

export default function Square({
  row,
  col,
  piece,
  isValidMove,
  isSelected,
  onClick,
}) {
  const isDark = (row + col) % 2 === 1;
  const baseClass = isDark ? "square dark" : "square light";
  const selectedClass = isSelected ? " selected" : "";
  const validMoveClass = isValidMove ? " valid-move" : "";

  return (
    <div className={`${baseClass}${selectedClass}${validMoveClass}`} onClick={onClick}>
      {piece && <img src={piece} alt="chess piece" className="piece" />}
    </div>
  );
}
