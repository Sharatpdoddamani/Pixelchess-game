import React from "react";

export default function Piece({ image }) {
  return <img src={image} alt="" className="piece" draggable={true} />;
}
