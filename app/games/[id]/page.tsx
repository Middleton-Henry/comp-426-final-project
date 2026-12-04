"use client"

import Header from "@/components/Header";
import UserLink from "@/components/UserLink";


import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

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

export default function BrowseGame() {

  const {id} = useParams();

  const router = useRouter();

  let [title, setTitle] = useState("");
  let [platform, setPlatform] = useState("");
  let [saves, setSaves] = useState<any[]>([]);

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
    .then((result) => {setSaves(result)})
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
        {saves.map(({id: saveId, description, userId, username, uploadDate, gameVersion, fileUrl}) => {
          const authorName = username || userId;
          return (
            <div className="save-panel" key={saveId || description}>
              <div className="save-info">
                <h2>{description}</h2>
                <p>
                  Posted by{" "}
                  {username ? <UserLink username={username} /> : authorName}{" "}
                  @ {uploadDate} | Version {gameVersion}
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
    </main>
    </>
  );
}