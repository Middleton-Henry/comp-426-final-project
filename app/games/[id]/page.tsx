"use client"

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function BrowseGame() {
  const {id} = useParams();

  const router = useRouter();

  let [title, setTitle] = useState("");
  let [platform, setPlatform] = useState("");
  let [saves, setSaves] = useState([]);

  useEffect(() => {
    fetch("../api/games/" + id)
    .then((result) => result.json())
    .then(({title, platform}) => {
      setTitle(title);
      setPlatform(platform);
    });

    fetch("../api/games/" + id + "/saves")
    .then((result) => result.json())
    .then((result) => setSaves(result));
  }, []);

  return (
    <main>
      <h1>{title}</h1>
      <h3>Platform: {platform}</h3>

      {saves.map(({description, userId, uploadDate, gameVersion, fileUrl}) => {
        return (
          <div key={description}>
            <h4>{description}</h4>
            <p>Posted by {userId} @ {uploadDate} | Version {gameVersion}</p>
            <button onClick={() => {console.log(fileUrl)}}>Download</button>
          </div>
        );
      })}
      
    </main>
  );
}