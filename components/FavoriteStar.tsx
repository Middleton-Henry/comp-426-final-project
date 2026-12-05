"use client"
import { useState, useEffect } from "react"
import { supabase } from "@/lib/supabase";

export default function FavoriteStar({id}: {id: number}) {
    const [favorited, setFavorited] = useState<boolean>(false);

    useEffect(() => {
        supabase.auth.getSession().then(({data}) => {
            if(!data.session) {
                return -1;
            }
            return data.session.user.id;
        }).then((userId) => fetch("../api/favorited/" + userId + "/" + id)
        .then((result) => result.json())
        .then(({result}) => setFavorited(result)))
    }, []);

    const toggleFavorite = (gId : number) => {
        supabase.auth.getSession().then(({data}) => {
              if(!data.session) {
                return;
              }
        
              const userId = data.session.user.id;
              const gameId = gId;
        
              fetch("/api/favorites", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({gameId, userId}),
            });
            });

        setFavorited(!favorited);
    }

    return (
        <>
        {favorited && 
          <button
            className="favorite-button"
            onClick={() => toggleFavorite(id)}
            title="Favorite">
            ★
          </button>
        }

        {!favorited &&
        <button
          className="favorite-button"
          onClick={() => toggleFavorite(id)}
          title="Favorite">
          ☆
        </button>
        }
        </>
    );
}