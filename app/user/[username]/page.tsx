"use client"

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Header from "@/components/Header";

export default function User() {
    const { username } = useParams();

    const [userData, setUserData] = useState<string>("");
    const [userID, setUserID] = useState("");
    const [saves, setSaves] = useState([]);
    const [favorites, setFavorites] = useState([]);

    useEffect(() => {
        fetch("../api/username/" + username)
        .then((result) => result.json())
        .then(({id, username}) => {
            setUserID(id);
            setUserData(username);

            return id;
        })
        .then((id) => {
            fetch("../api/user/saves/" + id)
            .then((result) => result.json())
            .then((result) => setSaves(result))
            .catch((error) => console.error("Failed to load saves: ", error));

            fetch("../api/favorites/" + id)
            .then((result) => result.json())
            .then((result) => setFavorites(result))
            .catch((error) => console.error("Failed to load faves: ", error));
        });


    }, []);

    return (
        <>
        <Header />
        <main>
        <div className="game-header">
          <h1>{userData}</h1>
        </div>
        <div className="post-container">
            <div className="post-category-left">
                <h3 className="post-category-text">Uploads</h3>
            </div>
            <div className="post-category-right">
                <h3 className="post-category-text">Favorites</h3>
            </div>
        </div>
        
        </main>
        </>
    );
}