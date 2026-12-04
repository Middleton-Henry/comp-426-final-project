"use client"

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Header from "@/components/Header";

export default function User() {
    const { username } = useParams();

    const [userData, setUserData] = useState<string>("");

    useEffect(() => {
        fetch("../api/username/" + username)
        .then((result) => result.json())
        .then((result) => setUserData(result["username"]));
    });

    return (
        <>
        <Header />
        <main>
        <div className="game-header">
          <h1>{userData}</h1>
        </div>
        </main>
        </>
    );
}