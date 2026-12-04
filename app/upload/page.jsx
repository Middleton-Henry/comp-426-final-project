"use client"

import Header from "@/components/Header";


import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";

export default function UploadSave() {

  const router = useRouter();
  const { session } = useAuth();

  let [games, setGames] = useState([]);
  let [gameSearch, setGameSearch] = useState("");
  let [selectedGame, setSelectedGame] = useState(null);
  let [showGameDropdown, setShowGameDropdown] = useState(false);

  let [showNewGame, setShowNewGame] = useState(false);
  let [newTitle, setNewTitle] = useState("");
  let [newPlatform, setNewPlatform] = useState("");

  let [existingVersions, setExistingVersions] = useState([]);
  let [versionChoice, setVersionChoice] = useState("__new__");
  let [customVersion, setCustomVersion] = useState("");

  let [description, setDescription] = useState("");
  let [file, setFile] = useState(null);
  let [status, setStatus] = useState("");

  useEffect(() => {
    fetch("/api/games")
    .then((result) => result.json())
    .then((result) => {
      if (Array.isArray(result)) {
        setGames(result);
      }
    })
    .catch((error) => console.error("Failed to load games:", error));

  }, []);

  useEffect(() => {
    if (!selectedGame?.id) {
      setExistingVersions([]);
      setVersionChoice("__new__");
      return;
    }

    fetch("/api/games/" + selectedGame.id + "/saves")
    .then((result) => result.json())
    .then((result) => {
      if (!Array.isArray(result)) {
        setExistingVersions([]);
        return;
      }

      const versions = [];
      for (const save of result) {
        const ver = save.gameVersion ?? save.game_version;
        if (ver && !versions.includes(ver)) {
          versions.push(ver);
        }
      }

      setExistingVersions(versions);
      setVersionChoice(versions.length > 0 ? versions[0] : "__new__");
      setCustomVersion("");
    })
    .catch((error) => console.error("Failed to load game versions:", error));

  }, [selectedGame]);

  const filteredGames = games.filter((game) => {
    const query = gameSearch.trim().toLowerCase();
    if (!query) {
      return true;
    }
    const titleMatch = (game.title || "").toLowerCase().includes(query);
    const platformMatch = (game.platform || "").toLowerCase().includes(query);
    return titleMatch || platformMatch;
  });

  const isGameSelected = Boolean(selectedGame?.id);

  const handleSelectGame = (game) => {
    setSelectedGame(game);
    setGameSearch(`${game.title} (${game.platform || "Unknown"})`);
    setShowGameDropdown(false);
    setShowNewGame(false);
    setStatus("");
  };

  const handleCreateGame = async () => {
  const trimmedTitle = newTitle.trim();
  const trimmedPlatform = newPlatform.trim();

  if (!trimmedTitle) {
    setStatus("Please enter a game title.");
    return;
  }

  setStatus("Adding game...");

  try {
    const response = await fetch("/api/games", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: trimmedTitle,
        platform: trimmedPlatform || null,
      }),
    });

    const rawText = await response.text();
    const data = rawText ? JSON.parse(rawText) : {};

    if (!response.ok || data.error) {
      setStatus(data.error || `Request failed (${response.status})`);
      return;
    }

    const newGame = Array.isArray(data) ? data[0] : data;
    setGames((prev) => [...prev, newGame]);
    setSelectedGame(newGame);
    setGameSearch(`${newGame.title} (${newGame.platform || "Unknown"})`);
    setNewTitle("");
    setNewPlatform("");
    setShowNewGame(false);
    setShowGameDropdown(false);
    setExistingVersions([]);
    setVersionChoice("__new__");
    setStatus("");
  } catch (error) {
    console.error("Failed to create game:", error);
    setStatus("Failed to add new game.");
  }
};

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!session?.user?.id) {
      setStatus("Please log in before uploading a save.");
      return;
    }

    if (!isGameSelected) {
      setStatus("Please select a game first.");
      return;
    }

    if (!file) {
      setStatus("Please choose a save file.");
      return;
    }

    const finalVersion =
      versionChoice === "__new__" ? customVersion.trim() : versionChoice;

    if (versionChoice === "__new__" && !finalVersion) {
      setStatus("Please enter a new game version or choose an existing one.");
      return;
    }

    setStatus("Uploading...");

    const formData = new FormData();
    formData.append("gameId", String(selectedGame.id));
    formData.append("userId", session.user.id);
    formData.append("description", description);
    formData.append("gameVersion", finalVersion);
    formData.append("file", file);

    fetch("/api/saves", {
      method: "POST",
      headers: session?.access_token
        ? { Authorization: `Bearer ${session.access_token}` }
        : {},
      body: formData,
    })
    .then((result) => result.json())
    .then((data) => {
      if (data.error) {
        setStatus(data.error);
      } else {
        router.push("/games/" + selectedGame.id);
      }
    })
    .catch((error) => {
      console.error("Upload failed:", error);
      setStatus("Failed to upload save.");
    });
  };

  return (
    <>
    <Header/>
    <main>
      <form className="upload-form" onSubmit={handleSubmit}>
        <h1>Upload Save</h1>

        <section className="upload-section">
          <h2>Game</h2>

          <div className="game-combobox">
            <div className="game-search-row">
              <input
                type="text"
                placeholder="Search game by title or platform..."
                value={gameSearch}
                onFocus={() => {
                  if (!selectedGame) {
                    setShowGameDropdown(true);
                  }
                }}
                onChange={(event) => {
                  setGameSearch(event.target.value);
                  setSelectedGame(null);
                  setShowGameDropdown(true);
                }}
              />
              <button
                type="button"
                className="secondary dropdown-toggle"
                onClick={() => setShowGameDropdown((prev) => !prev)}
                aria-label="Toggle game list"
              >
                {showGameDropdown ? "▲" : "▼"}
              </button>
            </div>

            {showGameDropdown && !selectedGame && (
              <div className="game-dropdown-list" role="listbox">
                {filteredGames.map((game) => {
                  return (
                    <button
                      type="button"
                      className="secondary game-dropdown-option"
                      key={game.id}
                      onClick={() => handleSelectGame(game)}
                    >
                      <span>{game.title}</span>
                      <span className="muted">{game.platform || "Unknown"}</span>
                    </button>
                  );
                })}

                {filteredGames.length === 0 && (
                  <p className="muted dropdown-empty">No matching games found.</p>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            className="secondary"
            onClick={() => {
              setShowNewGame((prev) => {
                const next = !prev;
                if (next) {
                  setSelectedGame(null);
                  setShowGameDropdown(false);
                }
                return next;
              });
            }}
          >
            {showNewGame ? "Cancel New Game" : "+ Add New Game"}
          </button>

          {showNewGame && (
            <div className="new-game-box">
              <input
                type="text"
                placeholder="New game title"
                value={newTitle}
                onChange={(event) => setNewTitle(event.target.value)}
              />
              <input
                type="text"
                placeholder="Platform (e.g., PC, Switch, PS5)"
                value={newPlatform}
                onChange={(event) => setNewPlatform(event.target.value)}
              />
              <button
                type="button"
                className="secondary"
                onClick={handleCreateGame}
              >
                Save Game
              </button>
            </div>
          )}
        </section>

        <section className={`upload-section ${!isGameSelected ? "section-disabled" : ""}`}>
          <h2>Version</h2>

          <div className="version-group">
            <select
              value={versionChoice}
              disabled={!isGameSelected}
              onChange={(event) => setVersionChoice(event.target.value)}
            >
              {existingVersions.map((ver) => {
                return (
                  <option key={ver} value={ver}>
                    {ver}
                  </option>
                );
              })}
              <option value="__new__">+ Enter new version...</option>
            </select>

            {versionChoice === "__new__" && (
              <input
                type="text"
                placeholder="New game version (e.g., 1.0.4)"
                value={customVersion}
                disabled={!isGameSelected}
                onChange={(event) => setCustomVersion(event.target.value)}
              />
            )}
          </div>
        </section>

        <section className={`upload-section ${!isGameSelected ? "section-disabled" : ""}`}>
          <h2>File</h2>

          <input
            type="text"
            placeholder="Save description"
            value={description}
            disabled={!isGameSelected}
            onChange={(event) => setDescription(event.target.value)}
            required
          />

          <input
            type="file"
            disabled={!isGameSelected}
            onChange={(event) => setFile(event.target.files?.[0] || null)}
            required
          />
        </section>

        <section className={`upload-section ${!isGameSelected ? "section-disabled" : ""}`}>
          <h2>Upload</h2>

          <button type="submit" disabled={!isGameSelected}>
            Upload Save
          </button>

          {status && <p className="muted">{status}</p>}
        </section>
      </form>
    </main>
    </>
  );
}