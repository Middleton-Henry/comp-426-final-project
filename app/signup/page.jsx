"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function Signup() {
  const { signUp } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [handle, setHandle] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { data, error } = await signUp(email, password, name, handle);

    if (error) {
      window.alert(error.message);
      return;
    }
    if (!data.session) {
      window.alert("Account created, but you are not logged in");
      return;
    }
    router.push("/");
  };

  return (
    <form onSubmit={handleSubmit}>
      <h1>Sign up</h1>
      <input type="email" placeholder="Email" value={email}
        onChange={(e) => setEmail(e.target.value)} required />
      <input placeholder="Name" value={name}
        onChange={(e) => setName(e.target.value)} required />
      <input placeholder="Handle" value={handle}
        onChange={(e) => setHandle(e.target.value)} required />
      <input type="password" placeholder="Password" value={password}
        onChange={(e) => setPassword(e.target.value)} required />
      <button type="submit">Sign up</button>
      <p>Already have an account? <Link href="/login">Log in</Link></p>
    </form>
  );
}