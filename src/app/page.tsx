"use client";

import { useState } from "react";
import { signIn, signOut, signUp, useSession } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";

export default function DevAuthPage() {
  const { data: session } = useSession();
  const [name, setName] = useState("Test Buyer");
  const [email, setEmail] = useState("buyer@test.com");
  const [password, setPassword] = useState("Test123");
  const [role, setRole] = useState<"user" | "seller">("user");
  const [log, setLog] = useState("");

  const show = (value: unknown) => setLog(JSON.stringify(value, null, 2));

  return (
    <main style={{ padding: 24, maxWidth: 520, display: "grid", gap: 8 }}>
      <h1>Phase 0 auth test (temporary)</h1>
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="name" />
      <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email" />
      <input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="password" />
      <select value={role} onChange={(e) => setRole(e.target.value as "user" | "seller")}>
        <option value="user">Buy (user)</option>
        <option value="seller">Sell (seller)</option>
      </select>
      <button onClick={async () => show(await signUp.email({ name, email, password, role }))}>Sign up</button>
      <button onClick={async () => show(await signIn.email({ email, password }))}>Sign in</button>
      <button onClick={async () => show(await apiFetch("/me").catch((e) => ({ error: e.message, code: e.code })))}>
        Call server /api/me
      </button>
      <button onClick={async () => show(await signOut())}>Sign out</button>
      <p>Session: {session ? `${session.user.email} (${(session.user as { role?: string }).role})` : "none"}</p>
      <pre>{log}</pre>
    </main>
  );
}