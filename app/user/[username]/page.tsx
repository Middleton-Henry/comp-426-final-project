"use client"

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import GameLink from "@/components/GameLink";
import Header from "@/components/Header";
import { view } from "drizzle-orm/sqlite-core";

function formatUploadDate(dateString: string) {
  if (!dateString) return "Unknown date";

  const date = new Date(dateString);

  if (isNaN(date.getTime())) return "Unknown date";

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export default function User() {
    const { username } = useParams();

    const router = useRouter();

    const [userData, setUserData] = useState<string>("");
    const [viewSaves, setViewSaves] = useState<boolean>(true);
    const [saves, setSaves] = useState([]);
    const [favorites, setFavorites] = useState([]);

    useEffect(() => {
        fetch("../api/username/" + username)
        .then((result) => result.json())
        .then(({id, username}) => {
            setUserData(username);

            return id;
        })
        .then((id) => {
            fetch("../api/user/saves/" + id)
            .then((result) => result.json())
            .then((result) => {
                setSaves(result);
                console.log(JSON.stringify(result));
            })
            .catch((error) => console.error("Failed to load saves: ", error));

            fetch("../api/favorites/" + id)
            .then((result) => result.json())
            .then((result) => {
                const {favorites} = result;
                setFavorites(favorites)
            })
            .catch((error) => console.error("Failed to load faves: ", error));
        });


    }, []);

    function getOriginalFileName(fileUrl: string, fallbackName = "save-file") {
        if (!fileUrl) {
            return fallbackName;
        }

        try {
            const pathname = new URL(fileUrl).pathname;
            const rawName = decodeURIComponent(pathname.split("/").pop() || fallbackName);
            return rawName.replace(/^\d+-/, "") || fallbackName;
        } catch {
            const rawName = decodeURIComponent(fileUrl.split("/").pop()?.split("?")[0] || fallbackName);
            return rawName.replace(/^\d+-/, "") || fallbackName;
        }
    }

    async function handleDownloadSave(fileUrl: string, fallbackName: string) {
        if (!fileUrl) {
            console.error("Missing fileUrl for save");
            return;
        }

        const fileName = getOriginalFileName(fileUrl, fallbackName);

        try {
            const response = await fetch(fileUrl);
            if (!response.ok) {
            throw new Error(`Download failed with status ${response.status}`);
            }

            const blob = await response.blob();
            const objectUrl = URL.createObjectURL(blob);

            const link = document.createElement("a");
            link.href = objectUrl;
            link.download = fileName;
            document.body.appendChild(link);
            link.click();
            link.remove();

            setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
        } catch (error) {
            console.error("Failed to download save:", error);
        }
    }

    return (
        <>
        <Header />
        <main>
        <div className="game-header">
          <h1>{userData}</h1>
        </div>
        <div className="post-container">
            {viewSaves && 
            <>
            <div className="post-category-left">
                <h3 className="post-category-text" onClick={() => setViewSaves(true)}>Uploads</h3>
            </div>
            <div className="post-category-right-unselected">
                <h3 className="post-category-text-unselected" onClick={() => setViewSaves(false)}>Favorites</h3>
            </div>

            </>
            }
            
            {!viewSaves && 
            <>
            <div className="post-category-left-unselected">
                <h3 className="post-category-text-unselected" onClick={() => setViewSaves(true)}>Uploads</h3>
            </div>
            <div className="post-category-right">
                <h3 className="post-category-text" onClick={() => setViewSaves(false)}>Favorites</h3>
            </div>
            </>
            }
        </div>

        {viewSaves &&
        <div className="saves-list">
                {saves.map(({id: saveId, description, userId, username, uploadDate, gameVersion, fileUrl, game : {id, title}}) => {
                  const gameName = title || id;
                  return (
                    <div className="save-panel" key={saveId || description}>
                      <div className="save-info">
                        <h2>{description}</h2>
                        <p>
                          For{" "}
                          {id ? <GameLink id={id} name={title} /> : gameName}{" "}
                          @ {formatUploadDate(uploadDate)} | Version {gameVersion}
                        </p>
                      </div>
        
                      <button
                        className="secondary"
                        onClick={() => handleDownloadSave(fileUrl, `${description || "save"}-${saveId || "file"}`)}
                      >
                        Download
                      </button>
                    </div>
                  );
                })}
        </div>
        }
        {!viewSaves &&
        <div className="games-grid">
            {favorites.map(({id: id, title, platform}) =>{
                return (
                <div className="game-panel" key={id}>

                <div className="game-info" onClick={() => {router.push("/games/" + id)}}>
                    <h2>{title}</h2>
                    <p>Platform: {platform || "Unknown"}</p>
                </div>

                </div>
                );
            })}
            
        </div>
        }
        
        </main>
        </>
    );
}