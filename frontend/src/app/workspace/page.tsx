"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const Editor = dynamic(() => import("@monaco-editor/react"), { ssr: false });
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export default function WorkspacePage() {
  const [code, setCode] = useState('def greet(name):\n    return f"Hello, {name}!"\n\nprint(greet("MentorLink"))\n');
  const [language, setLanguage] = useState("python");
  const [sessionId, setSessionId] = useState("");
  const [connection, setConnection] = useState("Personal workspace");
  const [callStatus, setCallStatus] = useState("Not connected");
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [muted, setMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);
  const [remoteCursor, setRemoteCursor] = useState<{line:number;column:number}|null>(null);
  const socket = useRef<WebSocket | null>(null);
  const pc = useRef<RTCPeerConnection | null>(null);
  const local = useRef<MediaStream | null>(null);
  const remoteVideo = useRef<HTMLVideoElement | null>(null);
  const localVideo = useRef<HTMLVideoElement | null>(null);
  const suppress = useRef(false);
  const [language, setLanguage] = useState("python");
  const [sessionId, setSessionId] = useState("");
  const [connection, setConnection] = useState("Personal workspace");
  const [callStatus, setCallStatus] = useState("Not connected");
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [muted, setMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);\n  const [remoteCursor, setRemoteCursor] = useState<{line:number;column:number}|null>(null);
  const socket = useRef<WebSocket | null>(null);
  const pc = useRef<RTCPeerConnection | null>(null);
  const local = useRef<MediaStream | null>(null);
  const remoteVideo = useRef<HTMLVideoElement | null>(null);\n  const localVideo = useRef<HTMLVideoElement | null>(null);
  const suppress = useRef(false);

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("sessionId");
    setSessionId(id || "");
    if (!id) return;
    const token = localStorage.getItem("mentor_token");
    if (!token) { setConnection("Please sign in first"); return; }
    const wsUrl = API_URL.replace(/^http/, "ws") + "/ws/sessions/" + id + "?token=" + encodeURIComponent(token);
    const ws = new WebSocket(wsUrl);
    socket.current = ws;
    ws.onopen = () => setConnection("Live session connected");
    ws.onclose = () => setConnection("Session connection closed");
    ws.onerror = () => setConnection("Could not connect. Check session approval.");
    ws.onmessage = async event => {
      const msg = JSON.parse(event.data);
      if (msg.type === "code" && typeof msg.code === "string") {
        suppress.current = true;
        setCode(msg.code);
        window.setTimeout(() => { suppress.current = false; }, 0);
      }
      if (msg.type === "signal") await handleSignal(msg.signal);\n      if (msg.type === "cursor" && msg.sender_id !== undefined) setRemoteCursor({ line: msg.line, column: msg.column });
    };
    return () => { ws.close(); socket.current = null; pc.current?.close(); };
  }, []);

  function send(data: object) {
    if (socket.current?.readyState === WebSocket.OPEN) socket.current.send(JSON.stringify(data));
  }

  function changeCursor(event: any) {\n    if (sessionId && event?.position) send({ type: "cursor", line: event.position.lineNumber, column: event.position.column });\n  }\n\n  function changeCode(value: string) {
    setCode(value);
    if (!suppress.current && sessionId) send({ type: "code", code: value });
  }

  async function ensurePeer() {
    if (pc.current) return pc.current;
    const peer = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
    pc.current = peer;
    peer.onicecandidate = event => { if (event.candidate) send({ type: "signal", signal: { candidate: event.candidate } }); };
    peer.ontrack = event => { setRemoteStream(event.streams[0]); };
    if (local.current) local.current.getTracks().forEach(track => peer.addTrack(track, local.current!));
    return peer;
  }

  async function handleSignal(signal: any) {
    const peer = await ensurePeer();
    if (signal?.description) {
      await peer.setRemoteDescription(signal.description);
      if (signal.description.type === "offer") {
        const answer = await peer.createAnswer();
        await peer.setLocalDescription(answer);
        send({ type: "signal", signal: { description: peer.localDescription } });
      }
    } else if (signal?.candidate) {
      try { await peer.addIceCandidate(signal.candidate); } catch {}
    }
  }

  async function startCall() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
      local.current = stream;
      const peer = await ensurePeer();
      stream.getTracks().forEach(track => peer.addTrack(track, stream));
      const offer = await peer.createOffer();
      await peer.setLocalDescription(offer);
      send({ type: "signal", signal: { description: peer.localDescription } });
      setCallStatus("Calling…");
    } catch {
      setCallStatus("Camera/microphone permission unavailable");
    }
  }

  async function shareScreen() {
    try {
      const display = await navigator.mediaDevices.getDisplayMedia({ video: true });
      const track = display.getVideoTracks()[0];
      const sender = pc.current?.getSenders().find(item => item.track?.kind === "video");
      if (sender) await sender.replaceTrack(track);
      track.onended = async () => {
        const camera = local.current?.getVideoTracks()[0];
        if (sender && camera) await sender.replaceTrack(camera);
      };
      setCallStatus("Screen sharing");
    } catch { setCallStatus("Screen sharing cancelled"); }
  }

  function toggleMic() {
    const next = !muted; setMuted(next);
    local.current?.getAudioTracks().forEach(track => { track.enabled = !next; });
  }
  function toggleCamera() {
    const next = !cameraOff; setCameraOff(next);
    local.current?.getVideoTracks().forEach(track => { track.enabled = !next; });
  }
  function endCall() {
    pc.current?.close(); pc.current = null;
    local.current?.getTracks().forEach(track => track.stop()); local.current = null;
    setRemoteStream(null); if (localVideo.current) localVideo.current.srcObject = null; setCallStatus("Call ended");
  }

  useEffect(() => { if (remoteVideo.current && remoteStream) remoteVideo.current.srcObject = remoteStream; }, [remoteStream]);

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
        <Link href="/" className="font-bold text-indigo-300">← MentorLink</Link>
        <span className="text-sm text-slate-400">MentorLink · Shared learning workspace</span>
      </header>
      <section className="mx-auto max-w-6xl px-5 py-10">
        <h1 className="text-3xl font-black">Learning workspace</h1>
        <p className="mt-2 text-slate-400">{sessionId ? `Session #${sessionId} · ${connection}` : "Personal editor. Open this page with ?sessionId=SESSION_ID to join an accepted mentoring session."}</p>
        <div className="mt-6 grid gap-5 lg:grid-cols-[1.5fr_.8fr]">
          <div className="overflow-hidden rounded-2xl border border-slate-700">
            <div className="flex items-center justify-between bg-slate-900 px-4 py-3">
              <span className="text-sm font-semibold">main.{language === "python" ? "py" : language === "javascript" ? "js" : "ts"}</span>
              <select value={language} onChange={e => setLanguage(e.target.value)} className="rounded-lg bg-slate-800 px-3 py-2 text-sm"><option value="python">Python</option><option value="javascript">JavaScript</option><option value="typescript">TypeScript</option></select>
            </div>
            <Editor height="520px" theme="vs-dark" language={language} value={code} onChange={value => changeCode(value || "")} onMount={(_editor, monaco) => { _editor.onDidChangeCursorPosition(changeCursor); }} options={{ minimap: { enabled: false }, fontSize: 14, automaticLayout: true }} />
            <p className="bg-slate-900 px-4 py-2 text-xs text-slate-400">Code and cursor positions are broadcast to connected participants in this accepted session. {remoteCursor ? `Remote cursor: line ${remoteCursor.line}, column ${remoteCursor.column}.` : "Waiting for another participant."} Code execution is not included.</p>
          </div>
          <aside className="space-y-4">
            <div className="rounded-2xl border border-slate-700 bg-slate-900 p-4">
              <h2 className="font-bold">1-on-1 video call</h2>
              <p className="mt-1 text-xs text-slate-400">Peer-to-peer call using WebRTC. Both participants must open this session workspace.</p>
              <div className="mt-3 grid grid-cols-2 gap-2"><video ref={remoteVideo} autoPlay playsInline className="aspect-video w-full rounded-xl bg-black" /><video ref={localVideo} autoPlay muted playsInline className="aspect-video w-full rounded-xl bg-black" /></div>
              <p className="mt-2 text-xs text-slate-400">{callStatus}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button onClick={startCall} className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold">Start call</button>
                <button onClick={shareScreen} className="rounded-lg border border-slate-600 px-3 py-2 text-sm">Share screen</button>
                <button onClick={toggleMic} className="rounded-lg border border-slate-600 px-3 py-2 text-sm">{muted ? "Unmute" : "Mute"}</button>
                <button onClick={toggleCamera} className="rounded-lg border border-slate-600 px-3 py-2 text-sm">{cameraOff ? "Camera on" : "Camera off"}</button>
                <button onClick={endCall} className="rounded-lg bg-red-700 px-3 py-2 text-sm">End call</button>
              </div>
              <p className="mt-3 text-xs text-amber-300">For a two-person call, one participant starts the call and the other should also open this workspace and start their call if negotiation does not begin automatically. A TURN server may be needed on restrictive networks.</p>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
