"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const email = sessionStorage.getItem("staybnb_demo_reset_email");

    if (!email) {
      router.replace("/forgot-password");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSuccess(true);
    sessionStorage.removeItem("staybnb_demo_reset_email");

    setTimeout(() => router.push("/login"), 1800);
  }

  return (
    <main style={{minHeight:"100vh",display:"grid",placeItems:"center",background:"#f7f7f7",padding:20}}>
      <form onSubmit={handleSubmit} style={{width:"100%",maxWidth:430,background:"white",padding:32,borderRadius:16,boxShadow:"0 5px 25px #0001"}}>
        <h1 style={{fontSize:28,fontWeight:700,marginBottom:10}}>Create new password</h1>
        <p style={{color:"#666",marginBottom:25}}>Enter your new password below.</p>

        {success ? (
          <div style={{padding:15,background:"#e8f8ee",color:"#187a3d",borderRadius:9}}>
            Demo password reset completed. Redirecting to login...
          </div>
        ) : (
          <>
            <label style={{display:"block",fontWeight:600,marginBottom:8}}>New password</label>
            <input type="password" value={password} onChange={e=>setPassword(e.target.value)} minLength={8} required placeholder="Enter new password" style={{width:"100%",padding:14,border:"1px solid #ccc",borderRadius:9,marginBottom:18}} />

            <label style={{display:"block",fontWeight:600,marginBottom:8}}>Confirm new password</label>
            <input type="password" value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} required placeholder="Confirm new password" style={{width:"100%",padding:14,border:"1px solid #ccc",borderRadius:9,marginBottom:15}} />

            {error && <p style={{color:"red",marginBottom:12}}>{error}</p>}

            <button type="submit" style={{width:"100%",padding:14,background:"#ff385c",color:"white",border:0,borderRadius:9,fontWeight:700,cursor:"pointer"}}>Reset password</button>
          </>
        )}
      </form>
    </main>
  );
}
