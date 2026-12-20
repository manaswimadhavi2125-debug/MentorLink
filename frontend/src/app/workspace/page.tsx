"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";

const Editor = dynamic(() => import("@monaco-editor/react"), { ssr: false });

export default function WorkspacePage() {
  const [code, setCode] = useState('def greet(name):\n    return f"Hello, {name}!"\n\nprint(greet("MentorLink"))\n');
  const [language, setLanguage] = useState("python");
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
        <Link href="/" className="font-bold text-indigo-300">← MentorLink</Link>
        <span className="text-sm text-slate-400">Code workspace · local editor</span>
      </header>
      <section className="mx-auto max-w-6xl px-5 py-10">
        <h1 className="text-3xl font-black">Learning workspace</h1>
        <p className="mt-2 text-slate-400">A starter Monaco editor for practice. Changes stay in this browser session and are not shared with a mentor yet.</p>
        <div className="mt-6 overflow-hidden rounded-2xl border border-slate-700">
          <div className="flex items-center justify-between bg-slate-900 px-4 py-3">
            <span className="text-sm font-semibold">main.{language === "python" ? "py" : language === "javascript" ? "js" : "txt"}</span>
            <select value={language} onChange={e => setLanguage(e.target.value)} className="rounded-lg bg-slate-800 px-3 py-2 text-sm"><option value="python">Python</option><option value="javascript">JavaScript</option><option value="typescript">TypeScript</option></select>
          </div>
          <Editor height="520px" theme="vs-dark" language={language} value={code} onChange={value => setCode(value || "")} options={{ minimap: { enabled: false }, fontSize: 14, automaticLayout: true }} />
        </div>
      </section>
    </main>
  );
}
