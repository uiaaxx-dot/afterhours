"use client";
export const dynamic = "force-dynamic";
import { useState, useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { useParams } from "next/navigation";
import { Lock, Clock, Share2, MessageCircle, Play, Pause, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function MessagePage() {
  const { id } = useParams();
  const [msg, setMsg] = useState<any>(null);
  const [replies, setReplies] = useState<any[]>([]);
  const [replyText, setReplyText] = useState("");
  const [answerInput, setAnswerInput] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
    useEffect(() => {
    if (id) {
      fetchMessage();
      fetchReplies();
    }
  }, [id]);

  async function fetchMessage() {
    const { data } = await supabase.from("messages").select("*").eq("id", id).single();
    if (data) {
      setMsg(data);
      if (!data.lock_question) setUnlocked(true);
    }
  }

  async function fetchReplies() {
    const { data } = await supabase
      .from("replies")
      .select("*")
      .eq("message_id", id)
      .order("created_at", { ascending: true });
    if (data) setReplies(data);
  }

  function handleUnlock(e: React.FormEvent) {
    e.preventDefault();
    if (answerInput.toLowerCase().trim() === msg.lock_answer) {
      setUnlocked(true);
    } else {
      alert("Incorrect answer. Try again!");
    }
  }

  function toggleAudio() {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      if (audioRef.current.currentTime === 0 && msg.start_time) {
        audioRef.current.currentTime = msg.start_time;
      }
      audioRef.current.play();
      setIsPlaying(true);
    }
  }

  async function handleReply(e: React.FormEvent) {
    e.preventDefault();
    if (!replyText.trim()) return;
    await supabase.from("replies").insert([{ message_id: id, reply_text: replyText }]);
    setReplyText("");
    fetchReplies();
  }

  function isLightColor(hex: string) {
    if (!hex || hex.length !== 7) return false;
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return luma > 180;
  }
  if (!msg) return <div className="min-h-screen bg-black text-white flex items-center justify-center">Loading...</div>;

  const isTimeLocked = msg.unlock_at && new Date(msg.unlock_at) > new Date();
  const cardBg = msg.custom_color || "#09090b";
  const lightText = !isLightColor(cardBg);

  return (
    <main className="min-h-screen bg-black text-white p-6 flex flex-col items-center justify-center">
      <div className="max-w-lg w-full space-y-6">
        <Link href="/" className="inline-flex items-center gap-2 text-xs text-zinc-400 hover:text-white transition">
          <ArrowLeft className="w-4 h-4" /> Back to AfterHours
        </Link>

        {isTimeLocked ? (
          <div className="bg-zinc-950 border border-zinc-800 rounded-3xl p-8 text-center space-y-4">
            <Clock className="w-12 h-12 text-white mx-auto" />
            <h2 className="text-xl font-bold">Time Capsule Locked</h2>
            <p className="text-sm text-zinc-400">
              This note for <span className="text-white font-semibold">{msg.recipient}</span> unlocks on:
            </p>
            <p className="text-white font-mono text-sm">
              {new Date(msg.unlock_at).toLocaleString()}
            </p>
          </div>
        ) : !unlocked ? (
          <form onSubmit={handleUnlock} className="bg-zinc-950 border border-zinc-800 rounded-3xl p-8 text-center space-y-4">
            <Lock className="w-12 h-12 text-white mx-auto" />
            <h2 className="text-xl font-bold">Secret Question</h2>
            <p className="text-sm text-zinc-300">{msg.lock_question}</p>
            <input
              type="text"
              placeholder="Your answer..."
              value={answerInput}
              onChange={(e) => setAnswerInput(e.target.value)}
              className="w-full bg-black border border-zinc-800 rounded-xl p-3 text-sm text-center text-white focus:outline-none focus:border-white"
            />
            <button type="submit" className="w-full bg-white text-black font-semibold py-2.5 rounded-xl hover:bg-zinc-200 transition">
              Unlock Note
            </button>
          </form>
        ) : (
          <div
            style={{ backgroundColor: cardBg }}
            className={`border border-white/20 rounded-3xl p-7 shadow-2xl space-y-6 ${
              lightText ? "text-white" : "text-zinc-950"
            }`}
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs opacity-60 uppercase tracking-wider">To</p>
                <h1 className="text-2xl font-bold">{msg.recipient}</h1>
              </div>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href);
                  alert("Link copied! Ready to share on your Story.");
                }}
                className={`p-2.5 rounded-full transition ${lightText ? "bg-white/10 hover:bg-white/20" : "bg-black/10 hover:bg-black/20"}`}
                title="Copy Link"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </div>

            {msg.lyrics_snippet && (
              <p className="text-xs italic opacity-80 border-l-2 border-current pl-3">
                "{msg.lyrics_snippet}"
              </p>
            )}

            <p className="text-base leading-relaxed whitespace-pre-wrap font-medium">{msg.content}</p>

            {msg.clue && (
              <p className="text-xs opacity-65 pt-2">Clue: {msg.clue}</p>
            )}

            
                <audio ref={audioRef} src={msg.song_preview_url} onEnded={() => setIsPlaying(false)} />
              </div>
            )}{msg.song_preview_url && (
  msg.song_preview_url.includes("apple.com") ? (
    <div className={`rounded-2xl p-3.5 flex items-center justify-between ${lightText ? "bg-black/30" : "bg-black/10"}`}>
      <div className="flex items-center gap-3 overflow-hidden">
        {msg.song_cover && <img src={msg.song_cover} alt="" className="w-12 h-12 rounded-lg" />}
        <div className="truncate">
          <p className="text-sm font-semibold truncate">{msg.song_title}</p>
          <p className="text-xs opacity-75 truncate">{msg.song_artist}</p>
        </div>
      </div>
      <button
        onClick={toggleAudio}
        className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${lightText ? "bg-white text-black" : "bg-black text-white"}`}
      >
        {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
      </button>
      <audio ref={audioRef} src={msg.song_preview_url} onEnded={() => setIsPlaying(false)} />
    </div>
  ) : (
    <a
      href={msg.song_preview_url}
      target="_blank"
      rel="noopener noreferrer"
      className={`rounded-2xl p-4 flex items-center justify-between transition ${lightText ? "bg-white text-black hover:bg-zinc-200" : "bg-black text-white hover:bg-zinc-800"}`}
    >
      <div>
        <p className="text-sm font-bold">{msg.song_title}</p>
        <p className="text-xs opacity-70">Tap to listen on external app</p>
      </div>
      <Play className="w-4 h-4" />
    </a>
  )
)}

          </div>
        
        {unlocked && !isTimeLocked && (
          <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-semibold flex items-center gap-2 text-white">
              <MessageCircle className="w-4 h-4 text-zinc-400" /> Anonymous Replies ({replies.length})
            </h3>

            <div className="space-y-2.5 max-h-48 overflow-y-auto">
              {replies.map((r) => (
                <div key={r.id} className="bg-black border border-zinc-900 rounded-xl p-3 text-xs text-zinc-300">
                  {r.reply_text}
                </div>
              ))}
            </div>

            <form onSubmit={handleReply} className="flex gap-2">
              <input
                type="text"
                placeholder="Write an anonymous reply..."
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                className="flex-1 bg-black border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-white"
              />
              <button type="submit" className="bg-white text-black px-4 py-2 rounded-xl text-xs font-semibold hover:bg-zinc-200 transition">
                Reply
              </button>
            </form>
          </div>
        )}
       </main>
  );
}
