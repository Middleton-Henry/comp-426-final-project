"use client"

import Header from "@/components/Header";


import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function BrowseGames() {

  const router = useRouter();

  let [games, setGames] = useState([]);

  useEffect(() => {
    fetch("/api/games")
    .then((result) => result.json())
    .then((result) => setGames(result))
    .catch((error) => console.error("Failed to load games:", error));

  }, []);

  return (
    <>
    <Header/>


    <main>
      <h1>Games</h1>

      <div className="games-grid">
        {games.map(({id, title, platform, saveCount}) => {
          return (
            <div className="game-panel" key={id}>

              <div className="game-info" onClick={() => {router.push("/games/" + id)}}>
                <h2>{title}</h2>
                <p>Platform: {platform || "Unknown"}</p>
                <p>{saveCount} save files</p>
              </div>

              <button
                className="favorite-button"

                  onClick={() => {console.log({title} + "has been favorited")}}

                aria-label={"Favorite " + title} title="Favorite">☆
              </button>



            </div>
          );
        })}

      </div>



    </main>
    </>
  );
}