"use client"

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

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
        <main>
            <h1>{userData}</h1>
        </main>
        </>
    );
}