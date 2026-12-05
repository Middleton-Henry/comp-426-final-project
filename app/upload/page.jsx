"use client";

import Header from "@/components/Header";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";

// Levenshtein search function (allows for typos)
function levenshteinDistance(a, b) {
  const matrix = Array.from(
    { length: a.length + 1 },
    () => Array(b.length + 1).fill(0)
  );

  for (let i = 0; i <= a.length; i++) matrix[i][0] = i;
  for (let j = 0; j <= b.length; j++) matrix[0][j] = j;

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;

      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost
      );
    }
  }

  return matrix[a.length][b.length];
}

function fuzzyWordMatch(query, target) {
  if (target.includes(query)) return true;

  const distance = levenshteinDistance(query, target);

  const maxDistance =
    query.length <= 3 ? 1 :
    query.length <= 6 ? 2 :
    query.length <= 10 ? 3 : 4;

  return distance <= maxDistance;
}

function fuzzyMatchScore(query, title) {
  const normalizedQuery = query.toLowerCase().trim();
  const normalizedTitle = title.toLowerCase().trim();

  if (!normalizedQuery) return 0;

  // Exact matches and ordinary partial matches rank highest.
  if (normalizedTitle === normalizedQuery) return 0;
  if (normalizedTitle.startsWith(normalizedQuery)) return 0.1;
  if (normalizedTitle.includes(normalizedQuery)) return 0.2;

  const queryWords = normalizedQuery.split(/\s+/);
  const titleWords = normalizedTitle.split(/\s+/);

  let totalScore = 0;

  for (const queryWord of queryWords) {
    let bestScore = Infinity;

    for (const titleWord of titleWords) {
      const distance = levenshteinDistance(queryWord, titleWord);
      const score = distance / Math.max(queryWord.length, titleWord.length);

      if (fuzzyWordMatch(queryWord, titleWord)) {
        bestScore = Math.min(bestScore, score);
      }
    }

    if (bestScore === Infinity) return Infinity;

    totalScore += bestScore;
  }

  return totalScore / queryWords.length;
}

export default function UploadSave() {
  const router = useRouter();
  const { session } = useAuth();

  // Games
  const [games, setGames] = useState([]);
  const [gameSearch, setGameSearch] = useState("");
  const [selectedTitle, setSelectedTitle] = useState("");
  const [showGameDropdown, setShowGameDropdown] = useState(false);

  // Selected game/platform record
  const [selectedGame, setSelectedGame] = useState(null);
  const [platformChoice, setPlatformChoice] = useState("");

  // Add new game
  const [showNewGame, setShowNewGame] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newPlatform, setNewPlatform] = useState("");

  // Add new platform
  const [showNewPlatform, setShowNewPlatform] = useState(false);
  const [newPlatformName, setNewPlatformName] = useState("");

  // Versions
  const [existingVersions, setExistingVersions] = useState([]);
  const [versionChoice, setVersionChoice] = useState("");
  const [showNewVersion, setShowNewVersion] = useState(false);
  const [newVersionName, setNewVersionName] = useState("");

  // File and upload
  const [description, setDescription] = useState("");
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState("");

  if(!session) {
    return (
      <>
      <main>
        <h1>You are NOT logged in, you silly goose!</h1>
        <Link href="/login">Log in</Link>
        <p></p>
        <Link href="/signup">Sign up</Link>
        <p></p>
        <a href="https://www.youtube.com/watch?v=9lNZ_Rnr7Jc">A SPOOKY secret!!!</a>
      </main>
      </>
    );
  }

  // Load games
  useEffect(() => {
    fetch("/api/games")
      .then((result) => result.json())
      .then((result) => {
        if (Array.isArray(result)) {
          setGames(result);
        }
      })
      .catch((error) => {
        console.error("Failed to load games:", error);
      });
  }, []);

  // Get platforms belonging to selected title
  const availablePlatforms = [
    ...new Set(
      games
        .filter((game) => game.title === selectedTitle)
        .map((game) => game.platform || "Unknown")
    ),
  ];

  const isGameSelected = Boolean(selectedGame?.id);

  // Load versions when game/platform changes
  useEffect(() => {
  if (!selectedGame?.id) {
    setExistingVersions([]);
    setVersionChoice("");
    setShowNewVersion(false);
    setNewVersionName("");
    return;
  }

  setExistingVersions([]);
  setVersionChoice("");
  setShowNewVersion(false);
  setNewVersionName("");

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

      // Automatically select the first existing version.
      setVersionChoice(versions[0] || "");
    })
    .catch((error) => {
      console.error("Failed to load game versions:", error);
    });
}, [selectedGame]);

  // Filter game titles
  const filteredGames = [
      ...new Set(
        games.map((game) => game.title)
      ),
    ]
      .map((title) => ({
        title,
        score: fuzzyMatchScore(gameSearch, title),
      }))
      .filter((game) => game.score < Infinity)
      .sort((a, b) => a.score - b.score)
      .map((game) => game.title);

  // Select a game title
  const handleSelectTitle = (title) => {
    setSelectedTitle(title);
    setGameSearch(title);

    // Require platform selection again
    setSelectedGame(null);
    setPlatformChoice("");

    setShowGameDropdown(false);
    setShowNewGame(false);
    setShowNewPlatform(false);

    setStatus("");
  };

  // Select a platform
  const handleSelectPlatform = (platform) => {
    const game = games.find(
      (game) =>
        game.title === selectedTitle &&
        (game.platform || "Unknown") === platform
    );

    setPlatformChoice(platform);
    setSelectedGame(game || null);

    setShowNewPlatform(false);
    setNewPlatformName("");
    setStatus("");
  };

  //version helper
  const handleCreateVersion = () => {
    const trimmedVersion = newVersionName.trim();

    if (!selectedGame?.id) {
      setStatus("Please select a game and platform first.");
      return;
    }

    if (!trimmedVersion) {
      setStatus("Please enter a version.");
      return;
    }
    const duplicate = existingVersions.some(
      (version) =>
        version.toLowerCase() === trimmedVersion.toLowerCase()
    );

    if (duplicate) {
      setStatus("This version already exists.");
      return;
    }

    setExistingVersions((prev) => [...prev, trimmedVersion]);

    setVersionChoice(trimmedVersion);

    setNewVersionName("");
    setShowNewVersion(false);
    setStatus("");
  };

  // Create an entirely new game
  const handleCreateGame = async () => {
    const trimmedTitle = newTitle.trim();
    const trimmedPlatform = newPlatform.trim();

    if (!trimmedTitle || !trimmedPlatform) {
      setStatus("Please enter a game title and platform.");
      return;
    }

    setStatus("Adding game...");

    try {
      const response = await fetch("/api/games", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: trimmedTitle,
          platform: trimmedPlatform,
        }),
      });

      const rawText = await response.text();
      const data = rawText ? JSON.parse(rawText) : {};

      if (!response.ok || data.error) {
        setStatus(data.error || `Request failed (${response.status})`);
        return;
      }

      const newGame = Array.isArray(data) ? data[0] : data;

      if (!newGame?.id) {
        setStatus("Failed to retrieve the new game.");
        return;
      }

      setGames((prev) => [...prev, newGame]);

      setSelectedTitle(newGame.title);
      setGameSearch(newGame.title);

      setPlatformChoice(newGame.platform || "Unknown");
      setSelectedGame(newGame);

      setNewTitle("");
      setNewPlatform("");

      setShowNewGame(false);
      setShowNewPlatform(false);
      setShowGameDropdown(false);

      setStatus("");
    } catch (error) {
      console.error("Failed to create game:", error);
      setStatus("Failed to add new game.");
    }
  };

  // Add another platform to an existing game
  const handleCreatePlatform = async () => {
    const trimmedPlatform = newPlatformName.trim();

    if (!selectedTitle) {
      setStatus("Please select a game first.");
      return;
    }

    if (!trimmedPlatform) {
      setStatus("Please enter a platform.");
      return;
    }

    // Prevent duplicate platforms
    const duplicate = availablePlatforms.some(
      (platform) =>
        platform.toLowerCase() === trimmedPlatform.toLowerCase()
    );

    if (duplicate) {
      setStatus("This platform already exists for this game.");
      return;
    }

    setStatus("Adding platform...");

    try {
      const response = await fetch("/api/games", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: selectedTitle,
          platform: trimmedPlatform,
        }),
      });

      const rawText = await response.text();
      const data = rawText ? JSON.parse(rawText) : {};

      if (!response.ok || data.error) {
        setStatus(data.error || `Request failed (${response.status})`);
        return;
      }

      const newGame = Array.isArray(data) ? data[0] : data;

      if (!newGame?.id) {
        setStatus("Failed to retrieve the new platform.");
        return;
      }

      setGames((prev) => [...prev, newGame]);

      // Automatically select the newly created platform
      setPlatformChoice(newGame.platform || trimmedPlatform);
      setSelectedGame(newGame);

      setNewPlatformName("");
      setShowNewPlatform(false);

      setStatus("");
    } catch (error) {
      console.error("Failed to add platform:", error);
      setStatus("Failed to add platform.");
    }
  };

  // Upload save
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!session?.user?.id) {
      setStatus("Please log in before uploading a save.");
      return;
    }

    if (!selectedGame?.id) {
      setStatus("Please select a game and platform.");
      return;
    }

    if (!file) {
      setStatus("Please choose a save file.");
      return;
    }

    const finalVersion = versionChoice;

    if (!finalVersion) {
      setStatus("Please select or add a game version.");
      return;
    }

    setStatus("Uploading...");

    const formData = new FormData();

    formData.append("gameId", String(selectedGame.id));
    formData.append("userId", session.user.id);
    formData.append("description", description);
    formData.append("gameVersion", finalVersion);
    formData.append("file", file);

    try {
      const response = await fetch("/api/saves", {
        method: "POST",
        headers: session?.access_token
          ? {
              Authorization: `Bearer ${session.access_token}`,
            }
          : {},
        body: formData,
      });

      const data = await response.json();

      if (data.error || !response.ok) {
        setStatus(data.error || "Failed to upload save.");
      } else {
        router.push("/games/" + selectedGame.id);
      }
    } catch (error) {
      console.error("Upload failed:", error);
      setStatus("Failed to upload save.");
    }
  };

  return (
    <>
      <Header />

      <main>
        <form className="upload-form" onSubmit={handleSubmit}>
          <h1>Upload Save</h1>

          {/* GAME SELECTION */}
          <section className="upload-section">
            <h2>Game</h2>

            <div className="game-combobox">
              <div className="game-search-row">
                <input
                  type="text"
                  placeholder="Search game by title..."
                  value={gameSearch}
                  onFocus={() => setShowGameDropdown(true)}
                  onChange={(event) => {
                    setGameSearch(event.target.value);

                    setSelectedTitle("");
                    setSelectedGame(null);
                    setPlatformChoice("");

                    setShowNewPlatform(false);
                    setShowGameDropdown(true);
                    setStatus("");
                  }}
                />

                <button
                  type="button"
                  className="secondary dropdown-toggle"
                  onClick={() =>
                    setShowGameDropdown((prev) => !prev)
                  }
                  aria-label="Toggle game list"
                >
                  {showGameDropdown ? "▲" : "▼"}
                </button>
              </div>

              {showGameDropdown && (
                <div className="game-dropdown-list" role="listbox">
                  {filteredGames.map((title) => (
                    <button
                      type="button"
                      className="secondary game-dropdown-option"
                      key={title}
                      onClick={() => handleSelectTitle(title)}
                    >
                      {title}
                    </button>
                  ))}

                  {filteredGames.length === 0 && (
                    <p className="muted dropdown-empty">
                      No matching games found.
                    </p>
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
                    setSelectedTitle("");
                    setSelectedGame(null);
                    setPlatformChoice("");

                    setGameSearch("");
                    setShowGameDropdown(false);
                    setShowNewPlatform(false);
                  }

                  return next;
                });

                setStatus("");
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
                  onChange={(event) =>
                    setNewTitle(event.target.value)
                  }
                />

                <input
                  type="text"
                  placeholder="Platform (e.g., PC, Switch, PS5)"
                  value={newPlatform}
                  onChange={(event) =>
                    setNewPlatform(event.target.value)
                  }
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

          {/* PLATFORM SELECTION */}
          <section
            className={`upload-section ${
              !selectedTitle ? "section-disabled" : ""
            }`}
          >
            <h2>Platform</h2>

            <div className="version-group">
              <select
                value={platformChoice}
                disabled={!selectedTitle}
                onChange={(event) =>
                  handleSelectPlatform(event.target.value)
                }
              >
                <option value="" disabled>
                  Select platform...
                </option>

                {availablePlatforms.map((platform) => (
                  <option key={platform} value={platform}>
                    {platform}
                  </option>
                ))}
              </select>

              <button
                type="button"
                className="secondary"
                disabled={!selectedTitle}
                onClick={() => {
                  setShowNewPlatform((prev) => !prev);
                  setNewPlatformName("");
                  setStatus("");
                }}
              >
                {showNewPlatform
                  ? "Cancel New Platform"
                  : "+ Add New Platform"}
              </button>

              {showNewPlatform && (
                <div className="new-game-box">
                  <input
                    type="text"
                    placeholder="New platform (e.g., Xbox, PS5)"
                    value={newPlatformName}
                    onChange={(event) =>
                      setNewPlatformName(event.target.value)
                    }
                  />

                  <button
                    type="button"
                    className="secondary"
                    onClick={handleCreatePlatform}
                  >
                    Save Platform
                  </button>
                </div>
              )}
            </div>
          </section>

          
          {/* VERSION SELECTION */}
          <section
            className={`upload-section ${
              !isGameSelected ? "section-disabled" : ""
            }`}
          >
            <h2>Version</h2>

            <div className="version-group">
              <select
                value={versionChoice}
                disabled={!isGameSelected}
                onChange={(event) => {
                  setVersionChoice(event.target.value);
                  setStatus("");
                }}
              >
                <option value="" disabled>
                  Select version...
                </option>

                {existingVersions.map((version) => (
                  <option key={version} value={version}>
                    {version}
                  </option>
                ))}
              </select>

              <button
                type="button"
                className="secondary"
                disabled={!isGameSelected}
                onClick={() => {
                  setShowNewVersion((prev) => !prev);
                  setNewVersionName("");
                  setStatus("");
                }}
              >
                {showNewVersion
                  ? "Cancel New Version"
                  : "+ Add New Version"}
              </button>

              {showNewVersion && (
                <div className="new-game-box">
                  <input
                    type="text"
                    placeholder="New game version (e.g., 1.0.4)"
                    value={newVersionName}
                    onChange={(event) =>
                      setNewVersionName(event.target.value)
                    }
                  />

                  <button
                    type="button"
                    className="secondary"
                    onClick={handleCreateVersion}
                  >
                    Save Version
                  </button>
                </div>
              )}
            </div>
          </section>
          

          {/* FILE */}
          <section
            className={`upload-section ${
              !isGameSelected ? "section-disabled" : ""
            }`}
          >
            <h2>File</h2>

            <input
              type="text"
              placeholder="Save description"
              value={description}
              disabled={!isGameSelected}
              onChange={(event) =>
                setDescription(event.target.value)
              }
              required
            />

            <input
              type="file"
              disabled={!isGameSelected}
              onChange={(event) =>
                setFile(event.target.files?.[0] || null)
              }
              required
            />
          </section>

          {/* UPLOAD */}
          <section
            className={`upload-section ${
              !isGameSelected ? "section-disabled" : ""
            }`}
          >
            <h2>Upload</h2>

            <button type="submit" disabled={!isGameSelected}>
              Upload Save
            </button>

            {status && (
              <p className="muted">{status}</p>
            )}
          </section>
        </form>
      </main>
    </>
  );
}
