"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { api, getToken, User, MentorSession } from "@/lib/api";
import Chat from "@/components/Chat";

type AuthResponse = { access_token: string; token_type: string; user: User };

export default function HomePage() {
  const [mode, setMode] = useState<"login" | "register">("register");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"student" | "mentor">("student");
  const [user, setUser] = useState<User | null>(null);
  const [mentors, setMentors] = useState<User[]>([]);
  const [sessions, setSessions] = useState<MentorSession[]>([]);
  const [topic, setTopic] = useState("");
  const [mentorId, setMentorId] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function loadDashboard() {
    try {
      const me = await api<User>("/auth/me", {}, true);
      setUser(me);
      const [mentorList, sessionList] = await Promise.all([
        api<User[]>("/mentors"),
        api<MentorSession[]>("/sessions/me", {}, true),
      ]);
      setMentors(mentorList);
      setSessions(sessionList);
      if (mentorList.length) setMentorId(String(mentorList[0].id));
    } catch {
      localStorage.removeItem("mentor_token");
      setUser(null);
    }
  }

  useEffect(() => { if (getToken()) void loadDashboard(); }, []);

  async function submitAuth(event: FormEvent) {
    event.preventDefault(); setBusy(true); setMessage("");
    try {
      if (mode === "register") {
        await api<User>("/auth/register", { method: "POST", body: JSON.stringify({ name, email, password, role }) });
      }
      const result = await api<AuthResponse>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
      localStorage.setItem("mentor_token", result.access_token);
      setUser(result.user);
      setMessage("Welcome! Your account is ready.");
      await loadDashboard();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Something went wrong."); }
    finally { setBusy(false); }
  }

  async function bookSession(event: FormEvent) {
    event.preventDefault(); setBusy(true); setMessage("");
    try {
      await api<MentorSession>("/sessions", {
        method: "POST",
        body: JSON.stringify({ mentor_id: Number(mentorId), topic, scheduled_at: new Date(scheduledAt).toISOString() }),
      }, true);
      setMessage("Session request created.");
      setTopic(""); setScheduledAt("");
      await loadDashboard();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not book session."); }
    finally { setBusy(false); }
  }

  function logout() { localStorage.removeItem("mentor_token"); setUser(null); setSessions([]); setMessage("You have signed out."); }

  async function updateSession(sessionId: number, action: "accept" | "reject" | "cancel") {
    setBusy(true);
    setMessage("");
    try {
      await api<MentorSession>(`/sessions/${sessionId}/${action}`, { method: "PATCH" }, true);
      setMessage(`Session ${action}ed successfully.`);
      await loadDashboard();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not update session.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <Link href="/" className="text-xl font-black tracking-tight text-indigo-700">MentorLink</Link>
          <nav className="flex items-center gap-4 text-sm font-medium">
            <Link href="/workspace" className="text-slate-600 hover:text-indigo-700">Code workspace</Link>
            {user && <button onClick={logout} className="rounded-lg border px-4 py-2">Sign out</button>}
          </nav>
        </div>
      </header>

      <section className="mx-auto grid max-w-6xl gap-10 px-6 py-14 lg:grid-cols-[1.1fr_.9fr]">
        <div className="flex flex-col justify-center">
          <p className="mb-3 text-sm font-bold uppercase tracking-[.2em] text-indigo-600">Learn one-to-one</p>
          <h1 className="max-w-xl text-4xl font-black leading-tight tracking-tight sm:text-6xl">Your next step starts with the right mentor.</h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">Discover experienced mentors, request focused sessions and keep your learning journey moving.</p>
          <div className="mt-8 flex flex-wrap gap-3 text-sm text-slate-600">
            <span className="rounded-full bg-indigo-50 px-4 py-2">Student & mentor accounts</span>
            <span className="rounded-full bg-indigo-50 px-4 py-2">Session requests</span>
            <span className="rounded-full bg-indigo-50 px-4 py-2">Code workspace</span>
          </div>
        </div>

        {!user ? (
          <div className="rounded-3xl border bg-white p-7 shadow-sm">
            <div className="mb-6 flex rounded-xl bg-slate-100 p-1">
              <button onClick={() => setMode("register")} className={`flex-1 rounded-lg py-2 text-sm font-semibold ${mode === "register" ? "bg-white shadow" : "text-slate-500"}`}>Create account</button>
              <button onClick={() => setMode("login")} className={`flex-1 rounded-lg py-2 text-sm font-semibold ${mode === "login" ? "bg-white shadow" : "text-slate-500"}`}>Sign in</button>
            </div>
            <h2 className="text-2xl font-bold">{mode === "register" ? "Join MentorLink" : "Welcome back"}</h2>
            <p className="mt-1 text-sm text-slate-500">{mode === "register" ? "Create a student or mentor account." : "Sign in to continue."}</p>
            <form onSubmit={submitAuth} className="mt-6 space-y-4">
              {mode === "register" && <>
                <label className="block text-sm font-medium">Full name<input required minLength={2} value={name} onChange={e => setName(e.target.value)} className="mt-1 w-full rounded-xl border px-4 py-3" placeholder="Your name" /></label>
                <label className="block text-sm font-medium">I am a<select value={role} onChange={e => setRole(e.target.value as "student" | "mentor")} className="mt-1 w-full rounded-xl border px-4 py-3"><option value="student">Student</option><option value="mentor">Mentor</option></select></label>
              </>}
              <label className="block text-sm font-medium">Email<input required type="email" value={email} onChange={e => setEmail(e.target.value)} className="mt-1 w-full rounded-xl border px-4 py-3" placeholder="you@example.com" /></label>
              <label className="block text-sm font-medium">Password<input required minLength={8} type="password" value={password} onChange={e => setPassword(e.target.value)} className="mt-1 w-full rounded-xl border px-4 py-3" placeholder="At least 8 characters" /></label>
              <button disabled={busy} className="w-full rounded-xl bg-indigo-600 px-5 py-3 font-bold text-white hover:bg-indigo-700 disabled:opacity-50">{busy ? "Please wait..." : mode === "register" ? "Create account" : "Sign in"}</button>
            </form>
            {message && <p className="mt-4 rounded-xl bg-indigo-50 p-3 text-sm text-indigo-800">{message}</p>}
          </div>
        ) : (
          <div className="rounded-3xl border bg-white p-7 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">{user.role} dashboard</p>
            <h2 className="mt-2 text-3xl font-black">Hello, {user.name}.</h2>
            <p className="mt-2 text-slate-600">Signed in as {user.email}</p>
            {user.role === "student" && <form onSubmit={bookSession} className="mt-7 space-y-3 border-t pt-6">
              <h3 className="font-bold">Request a mentoring session</h3>
              <label className="block text-sm">Choose mentor<select required value={mentorId} onChange={e => setMentorId(e.target.value)} className="mt-1 w-full rounded-xl border px-3 py-3"><option value="">Select a mentor</option>{mentors.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}</select></label>
              <label className="block text-sm">Topic<input required value={topic} onChange={e => setTopic(e.target.value)} className="mt-1 w-full rounded-xl border px-3 py-3" placeholder="e.g. Python interview preparation" /></label>
              <label className="block text-sm">Preferred date and time<input required type="datetime-local" value={scheduledAt} onChange={e => setScheduledAt(e.target.value)} className="mt-1 w-full rounded-xl border px-3 py-3" /></label>
              <button disabled={busy || !mentors.length} className="w-full rounded-xl bg-indigo-600 px-4 py-3 font-bold text-white disabled:opacity-50">Request session</button>
            </form>}
            {user.role === "mentor" && <div className="mt-7 border-t pt-6"><h3 className="font-bold">Your mentor profile</h3><p className="mt-2 text-sm text-slate-600">Your account is listed in the mentor directory. Students can request sessions with you.</p></div>}
            <div className="mt-7 border-t pt-6">
              <h3 className="font-bold">Your sessions</h3>
              {sessions.length ? (
                <ul className="mt-3 space-y-3">
                  {sessions.map(s => (
                    <li key={s.id} className="rounded-xl bg-slate-50 p-4">
                      <p className="font-semibold">{s.topic}</p>
                      <p className="mt-1 text-sm text-slate-500">
                        {new Date(s.scheduled_at).toLocaleString()} · {s.status}
                      </p>

                      {s.status === "requested" && user.role === "mentor" && (
                        <div className="mt-3 flex gap-2">
                          <button
                            disabled={busy}
                            onClick={() => updateSession(s.id, "accept")}
                            className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                          >
                            Accept
                          </button>
                          <button
                            disabled={busy}
                            onClick={() => updateSession(s.id, "reject")}
                            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                          >
                            Reject
                          </button>
                        </div>
                      )}

                      {(s.status === "requested" || s.status === "accepted") && user.role === "student" && (
                        <button
                          disabled={busy}
                          onClick={() => updateSession(s.id, "cancel")}
                          className="mt-3 rounded-lg border border-red-300 px-4 py-2 text-sm font-semibold text-red-700 disabled:opacity-50"
                        >
                          Cancel session
                        </button>
                      )}

                      {s.status === "accepted" && <div className="mt-3 flex flex-wrap items-center gap-3"><Chat sessionId={s.id} meId={user.id} /><Link href={`/workspace?sessionId=${s.id}`} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white">Join session workspace</Link></div>}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-slate-500">No session requests yet.</p>
              )}
            </div>
            {message && <p className="mt-4 rounded-xl bg-indigo-50 p-3 text-sm text-indigo-800">{message}</p>}
          </div>
        )}
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-16">
        <div className="mb-5 flex items-end justify-between"><div><p className="text-sm font-bold uppercase tracking-wider text-indigo-600">Meet the community</p><h2 className="mt-1 text-2xl font-black">Mentors</h2></div></div>
        {user && mentors.length > 0 ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{mentors.map(m => <article key={m.id} className="rounded-2xl border bg-white p-5"><div className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">{m.name.slice(0,1).toUpperCase()}</div><h3 className="mt-3 font-bold">{m.name}</h3><p className="text-sm text-slate-500">{m.bio || "Mentor on MentorLink"}</p></article>)}</div> : <p className="rounded-2xl border border-dashed bg-white p-6 text-sm text-slate-500">Sign in to load the mentor directory, or create a mentor account to appear here.</p>}
      </section>
      <footer className="border-t bg-white py-6 text-center text-sm text-slate-500">MentorLink · MVP starter</footer>
    </main>
  );
}
