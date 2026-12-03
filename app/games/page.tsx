"use client"

import Header from "@/components/Header";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function BrowseGames() {

  const router = useRouter();

  let [games, setGames] = useState([]);

  useEffect(() => {
    fetch("api/games")
    .then((result) => result.json())
    .then((result) => setGames(result));
  }, []);

  return (
    <>
    <Header/>
    <main>
      <h1>Games</h1>

      {games.map(({id, title, platform}) => {
        return (
          <button key={title} onClick={() => {router.push("/games/" + id)}}>{title} ({platform})</button>
        );
      })}
      
    </main>
    </>
  );
}