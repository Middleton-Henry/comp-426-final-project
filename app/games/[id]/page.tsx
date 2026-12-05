"use client"

import Header from "@/components/Header";
import UserLink from "@/components/UserLink";
import FavoriteStar from "@/components/FavoriteStar";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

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

function getOriginalFileName(fileUrl: string, fallbackName = "save-file") {
  if (!fileUrl) return fallbackName;

  try {
    const pathname = new URL(fileUrl).pathname;
    const rawName = decodeURIComponent(pathname.split("/").pop() || fallbackName);
    return rawName.replace(/^\d+-/, "") || fallbackName;
  } catch {
    const rawName = decodeURIComponent(
      fileUrl.split("/").pop()?.split("?")[0] || fallbackName
    );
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
  const { id } = useParams();

  const [title, setTitle] = useState("");
  const [platform, setPlatform] = useState("");
  const [saves, setSaves] = useState<any[]>([]);
  const [gameId, setGameId] = useState(-1);

  const [searchParam, setSearchParam] = useState("");
  const [selectedVersion, setSelectedVersion] = useState("All Versions");

  useEffect(() => {
    fetch("/api/games/" + id)
      .then((result) => result.json())
      .then(({ id, title, platform }) => {
        setGameId(id);
        setTitle(title);
        setPlatform(platform);
      })
      .catch((error) => console.error("Failed to load game:", error));

    fetch("/api/games/" + id + "/saves")
      .then((result) => result.json())
      .then((result) => setSaves(result))
      .catch((error) => console.error("Failed to load saves:", error));
  }, [id]);

  // Collect unique versions
  const versions = [
    "All Versions",
    ...Array.from(
      new Set(
        saves
          .map((save) => save.gameVersion)
          .filter((version) => version != null && version !== "")
      )
    ).sort(),
  ];

  // Filter saves by search and version
  const filteredSaves = saves.filter((save) => {
    const matchesSearch = (save.description || "").toLowerCase().includes(searchParam.toLowerCase());

    const matchesVersion = selectedVersion === "All Versions" || save.gameVersion === selectedVersion;

    return matchesSearch && matchesVersion;
  });

  return (
    <>
      <Header />

      <main>
        <div className="game-header">
          <div>
            <h1>{title}</h1>
            <p className="muted">Platform: {platform || "Unknown"}</p>
          </div>

          {gameId > 0 && <FavoriteStar id={gameId} />}
        </div>

        <div className="save-filters">
          <input
            type="text"
            placeholder="Search"
            value={searchParam}
            onChange={(t) => setSearchParam(t.target.value)}
          />

          <select
            value={selectedVersion}
            onChange={(t) => setSelectedVersion(t.target.value)}
          >
            {versions.map((version) => (
              <option key={version} value={version}>
                {version}
              </option>
            ))}
          </select>
        </div>

        <div className="saves-list">
          {filteredSaves.map(
            ({ id: saveId, description, userId, username, uploadDate, gameVersion, fileUrl }) => {
              const authorName = username || userId;

              return (
                <div className="save-panel" key={saveId || description}>
                  <div className="save-info">
                    <h2>{description}</h2>
                    <p>
                      Posted by{" "}
                      {username ? ( <UserLink username={username} />) : (authorName)}{" "} @ {formatUploadDate(uploadDate)} | Version {gameVersion || "Unknown"}
                    </p>
                  </div>

                  <button
                    className="secondary"
                    onClick={() =>
                      handleDownloadSave(
                        fileUrl,
                        `${description || "save"}-${saveId || "file"}`
                      )
                    }
                  >
                    Download
                  </button>
                </div>
              );
            }
          )}
        </div>

        {filteredSaves.length === 0 && (
          <p className="muted">No saves found.</p>
        )}
      </main>
    </>
  );
}
