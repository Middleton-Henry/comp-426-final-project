"use client";

import Header from "@/components/Header";

import { useEffect } from "react";
import { supabase } from "@/lib/supabase"

export default function Home() {
  useEffect(() => {
    try {
      supabase.auth.signUp({email : "test@email.com", password : "password"});
    } finally {}

    supabase.auth.signInWithPassword({ email, password });

    fetch("/api/games")
    .then(response => console.log(response));
  }, []);



  return (
  <>
  <Header />
  <h1>Home</h1>
    <h2>About us:</h2>
    <p>
        We are the bad apples
    </p>
    <img src="https://c.tenor.com/qAxYYDJrEugAAAAd/tenor.gif"></img>

  </>
  );
}