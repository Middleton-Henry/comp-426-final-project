"use client"

import Header from "@/components/Header";
import FavoriteStar from "@/components/FavoriteStar";
import { supabase } from "@/lib/supabase";


import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function BrowseGames() {

  const router = useRouter();

  let [games, setGames] = useState([]);
  let [searchParam, setSearchParam] = useState("");

  useEffect(() => {
    fetch("/api/games")
    .then((result) => result.json())
    .then((result) => setGames(result))
    .catch((error) => console.error("Failed to load games:", error));

  }, []);

  const toggleFavorite = (id: number) => {
    supabase.auth.getSession().then(({data}) => {
      if(!data.session) {
        return;
      }

      const userId = data.session.user.id;
      const gameId = id;

      fetch("api/favorites", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({gameId, userId}),
    });
    });
    return;
  }

  return (
    <>
    <Header/>


    <main>
      <h1>Games</h1>
      <input 
        type="text" 
        placeholder="Search"
        value={searchParam}
        onChange={(t) => {setSearchParam(t.target.value)}}
      />
      <div className="games-grid">
        {games.map(({id, title, platform, saveCount} : {id : number, title : string, platform : string, saveCount : number}) => {
          if (title.toLowerCase().includes(searchParam.toLowerCase())) {
            return (
            <div className="game-panel" key={id}>

              <div className="game-info" onClick={() => {router.push("/games/" + id)}}>
                <h2>{title}</h2>
                <p>Platform: {platform || "Unknown"}</p>
                <p>{saveCount} save files</p>
              </div>
              <FavoriteStar id={id} />
            </div>
          );
        }})}
      </div>
    </main>
    </>
  );
}