"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    sessionStorage.setItem("staybnb_demo_reset_email", email.trim());
    router.push("/reset-password");
  }

  return (
    <main style={{minHeight:"100vh",display:"grid",placeItems:"center",background:"#f7f7f7",padding:20}}>
      <form onSubmit={handleSubmit} style={{width:"100%",maxWidth:430,background:"white",padding:32,borderRadius:16,boxShadow:"0 5px 25px #0001"}}>
        <h1 style={{fontSize:28,fontWeight:700,marginBottom:10}}>Forgot password?</h1>
        <p style={{color:"#666",marginBottom:25}}>Enter your registered email address to continue.</p>
        <label style={{display:"block",fontWeight:600,marginBottom:8}}>Email address</label>
        <input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@example.com" required style={{width:"100%",padding:14,border:"1px solid #ccc",borderRadius:9,marginBottom:15}} />
        {error && <p style={{color:"red",marginBottom:12}}>{error}</p>}
        <button type="submit" style={{width:"100%",padding:14,background:"#ff385c",color:"white",border:0,borderRadius:9,fontWeight:700,cursor:"pointer"}}>Continue</button>
        <p style={{textAlign:"center",marginTop:20}}><a href="/login" style={{color:"#ff385c"}}>Back to login</a></p>
      </form>
    </main>
  );
}
