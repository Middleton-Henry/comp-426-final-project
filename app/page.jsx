"use client";

import Header from "@/components/Header";

import { useAuth } from "@/context/AuthContext";
import {useRouter } from "next/navigation";

export default function Home() {

  const { session, profile } = useAuth();
  const router = useRouter()

  return (
  <>
  <Header/>
  <main style={{display: 'flex', alignItems: 'center', flexDirection: 'column'}}>
    <div style={{display: 'flex'}}>
      <h1 style={{fontSize: '100px', marginBottom: '10px'}}>SAVE</h1>
      <h1 style={{fontSize: '100px', marginBottom: '10px', fontStyle: 'italic', color: '#c3eb25'}}>SHARE</h1>
    </div>
    <p style={{marginTop: '10px', fontStyle: 'italic'}}>"Everyday videogame for the young and old."</p>
    {!session &&
    <div  className="game-panel" style={{display: 'flex', marginTop: '100px', gap: '1rem'}}>
          <button onClick={() => router.push('/signup')}>Sign up</button>
          <button onClick={() => router.push('/login')}>Log in</button>
          <button onClick={() => router.push('/games')}>⌕ Browse games</button>
    </div>
    }
    {session &&
      <div  className="game-panel" style={{display: 'flex', marginTop: '100px', gap: '1rem'}}>
          <button onClick={() => router.push('/user/' + profile?.username)}>𓀠 My account</button>
          <button onClick={() => router.push('/upload')}>⬆ Upload save</button>
          <button onClick={() => router.push('/games')} >⌕ Browse games</button>
      </div>
    }
    <img  style={{margin: "300px"}}width="100" src="https://static.wikitide.net/nicosnextbotswiki/thumb/7/71/Gif_aooni.gif/300px-Gif_aooni.gif"></img>

  </main>

  </>
  );
}