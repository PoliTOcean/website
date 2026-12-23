"use client";

import Image from "next/image";
import { useState } from "react";
import { nextBoards, vehicles } from "./vehicles";

const renders = require.context("./", false, /-board-\w+\.webp$/);
const boards = [...vehicles, { id: "next", name: "Our next ROV", boards: nextBoards }]
  .flatMap(({ id: group, name: owner, boards }) => boards.filter(({ hidden }) => !hidden).map(board => {
    const image = name => renders(`./${group}-board-${name}.webp`).default;
    return { ...board, owner, key: group + "-" + board.id, image: image(board.id), back: board.back && image(board.back) };
  }));

export default function Boards() {
  const [key, setKey] = useState("nereo-fc");
  const [turned, setTurned] = useState(false);
  const board = boards.find(item => item.key === key);
  return <section className="boards" aria-labelledby="boards-title">
    <h2 id="boards-title">We design our own boards.</h2>
    <div className="boards-list" role="group" aria-labelledby="boards-title">
      {boards.map(item => <button key={item.key} aria-pressed={key === item.key} aria-label={`${item.name} for ${item.owner}`} onClick={() => { setKey(item.key); setTurned(false); }}>
        <Image src={item.image} alt="" width={150} height={120} unoptimized />
        <span><b>{item.name}</b>{item.owner}</span>
      </button>)}
    </div>
    <div className="board">
      <div className="board-view" key={key + turned}><Image src={turned ? board.back : board.image} alt={`${board.name}, ${board.owner}${turned ? ", from the back" : ""}`} fill unoptimized /></div>
      {board.back && <button onClick={() => setTurned(!turned)}>{turned ? "See the front" : "See the back"}</button>}
      <div aria-live="polite"><h3>{board.name}</h3><p>{board.text}{board.note && <small>{board.note}</small>}</p></div>
    </div>
  </section>;
}
