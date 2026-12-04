"use client"

import Header from "@/components/Header";


import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function BrowseGame() {

  const {id} = useParams();

  const router = useRouter();

  let [title, setTitle] = useState("");
  let [platform, setPlatform] = useState("");
  let [saves, setSaves] = useState([]);

  useEffect(() => {
    fetch("/api/games/" + id)
    .then((result) => result.json())
    .then(({title, platform}) => {
      setTitle(title);
      setPlatform(platform);
    })
    .catch((error) => console.error("Failed to load game:", error));

    fetch("/api/games/" + id + "/saves")
    .then((result) => result.json())
    .then((result) => setSaves(result))
    .catch((error) => console.error("Failed to load saves:", error));

  }, [id]);

  return (
    <>
    <Header/>
    <main>
      <div className="game-header">
        <div>
          <h1>{title}</h1>
          <p className="muted">Platform: {platform || "Unknown"}</p>
        </div>

        <button
          className="favorite-button"
          onClick={() => {console.log(title + " has been favorited")}}
          aria-label={"Favorite " + title}
          title="Favorite">
          ☆
        </button>
      </div>

      <div className="saves-list">
        {saves.map(({id: saveId, description, userId, uploadDate, gameVersion, fileUrl}) => {
          return (
            <div className="save-panel" key={saveId || description}>
              <div className="save-info">
                <h2>{description}</h2>
                <p>Posted by {userId} @ {uploadDate} | Version {gameVersion}</p>
              </div>

              <button className="secondary" onClick={() => {console.log(fileUrl)}}>
                Download
              </button>
            </div>
          );
        })}
      </div>
    </main>
    </>
  );
}