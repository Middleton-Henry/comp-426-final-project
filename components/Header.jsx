
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import UserLink from "./UserLink";

export default function Header() {
  const { session, profile, loading, signOut } = useAuth();

  const router = useRouter();

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
  };

  return (
    <header style={{ display: "flex", gap: "1rem", padding: "1rem" }}>
      <Link href="/">Home</Link>
      <Link href="/games">Games</Link>
      {session && <Link href="/upload">Upload</Link>}
      <span style={{ marginLeft: "auto" }} />
      {loading ? null : session ? (
        <>
          {profile?.username && <UserLink username={profile?.username} />}
          {!profile?.username && "..."}
          <button onClick={handleSignOut}>Sign out</button>
        </>
      ) : (
        <>
          <Link href="/login">Log in</Link>
          <Link href="/signup">Sign up</Link>
        </>
      )}
    </header>
  );
}
