"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { Search, Music, Lock, Clock, Send, Sparkles, MessageCircle, Disc, Palette } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const COLOR_PRESETS = [
  { name: "Pitch Black", hex: "#09090b" },
  { name: "Pure White", hex: "#ffffff" },
  { name: "Crimson Red", hex: "#450a0a" },
  { name: "Rose Pink", hex: "#500724" },
  { name: "Royal Purple", hex: "#2e1065" },
  { name: "Midnight Blue", hex: "#172554" },
  { name: "Emerald Green", hex: "#022c22" },
  { name: "Warm Amber", hex: "#451a03" },
];

export default function Home() {
  const router = useRouter();
 const [viewMode, setViewMode] = useState<"home" | "create" | "search">("home");
  const [messages, setMessages] = useState<any[]>([]);
  const [searchRecipient, setSearchRecipient] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const [recipient, setRecipient] = useState("");
  const [content, setContent] = useState("");
  const [clue, setClue] = useState("");
  const [lyrics, setLyrics] = useState("");
  const [selectedColor, setSelectedColor] = useState(COLOR_PRESETS[0].hex);
  const [lockQuestion, setLockQuestion] = useState("");
  const [lockAnswer, setLockAnswer] = useState("");
  const [unlockAt, setUnlockAt] = useState("");
  const [startTime, setStartTime] = useState(0);

  const [songQuery, setSongQuery] = useState("");
  const [songs, setSongs] = useState<any[]>([]);
  const [selectedSong, setSelectedSong] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchMessages();
  }, []);

  async function fetchMessages(searchQuery = "") {
    let query = supabase
      .from("messages")
      .select("*, replies(*)")
      .order("created_at", { ascending: false });

    if (searchQuery.trim()) {
      query = query.ilike("recipient", `%${searchQuery.trim()}%`).limit(50);
    } else {
      query = query.limit(20);
    }

    const { data } = await query;
    if (data) setMessages(data);
  }

  async function handleSearchChange(val: string) {
    setSearchRecipient(val);
    fetchMessages(val);
    if (val.trim().length > 0) {
      const { data } = await supabase
        .from("messages")
        .select("recipient")
        .ilike("recipient", `%${val.trim()}%`)
        .limit(15);
      if (data) {
        setSuggestions(Array.from(new Set(data.map((i) => i.recipient))));
        setShowSuggestions(true);
      }
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }
      async function searchSongs(q: string) {
    setSongQuery(q);
    if (!q.trim()) { setSongs([]); return; }
    if (q.trim().startsWith("http")) {
      const platform = q.includes("youtu") ? "YouTube" : q.includes("spotify") ? "Spotify" : q.includes("anghami") ? "Anghami" : "External Link";
      setSelectedSong({
        trackName: `${platform} Track`,
        artistName: "External Link Attached",
        artworkUrl100: "",
        previewUrl: q.trim(),
      });
      setSongs([]);
      return;
    }
    const domain = ["itunes", "apple", "com"].join(".");
    const res = await fetch(`https://${domain}/search?entity=song&limit=6&term=` + encodeURIComponent(q));
    const data = await res.json();
    setSongs(data.results || []);
  }


  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const { data, error } = await supabase.from("messages").insert([{
      recipient: recipient.trim(),
      content: content.trim(),
      clue: clue.trim() || null,
      song_title: selectedSong?.trackName || null,
      song_artist: selectedSong?.artistName || null,
      song_cover: selectedSong?.artworkUrl100 || null,
      song_preview_url: selectedSong?.previewUrl || null,
      start_time: startTime,
      lyrics_snippet: lyrics.trim() || null,
      custom_color: selectedColor,
      lock_question: lockQuestion.trim() || null,
      lock_answer: lockAnswer.trim().toLowerCase() || null,
      unlock_at: unlockAt ? new Date(unlockAt).toISOString() : null,
    }]).select().single();
        setLoading(false);
    if (error) { alert(error.message); return; }
    if (data) { await fetchMessages(); router.push("/m/" + data.id); }

  }

  function isLightColor(hex: string) {
    if (!hex || hex.length !== 7) return false;
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return (0.2126 * r + 0.7152 * g + 0.0722 * b) > 180;
  }
return (
    <main className="min-h-screen bg-black text-white p-6 md:p-12 font-sans">
      <div className="max-w-4xl mx-auto space-y-12">
        <header className="text-center space-y-3 pt-6 pb-4 border-b border-zinc-900">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tighter text-white">AfterHours</h1>
          <p className="text-zinc-400 text-sm">Send unspoken thoughts paired with a midnight soundtrack.</p>
        </header>
                {viewMode === "home" && (
          <div className="grid md:grid-cols-2 gap-6 py-10">
            <button
              type="button"
              onClick={() => setViewMode("create")}
              className="bg-white text-black hover:bg-zinc-200 rounded-3xl p-8 text-left space-y-3 transition shadow-xl"
            >
              <Sparkles className="w-8 h-8" />
              <h2 className="text-2xl font-bold tracking-tight">Send a Note</h2>
              <p className="text-sm text-zinc-600">Write an unspoken message paired with a song and custom card color.</p>
            </button>

            <button
              type="button"
              onClick={() => setViewMode("search")}
              className="bg-zinc-950 text-white border border-zinc-800 hover:border-white rounded-3xl p-8 text-left space-y-3 transition shadow-xl"
            >
              <Search className="w-8 h-8 text-zinc-400" />
              <h2 className="text-2xl font-bold tracking-tight">Search a Name</h2>
              <p className="text-sm text-zinc-400">Look up notes sent to a name and read or post anonymous replies.</p>
            </button>
          </div>
        )}

        {viewMode !== "home" && (
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setViewMode("home")}
              className="text-xs text-zinc-400 hover:text-white underline"
            >
              ← Back to Main Menu
            </button>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setViewMode("create")}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition ${viewMode === "create" ? "bg-white text-black" : "bg-zinc-900 text-zinc-400 hover:text-white"}`}
              >
                Send a Note
              </button>
              <button
                type="button"
                onClick={() => setViewMode("search")}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition ${viewMode === "search" ? "bg-white text-black" : "bg-zinc-900 text-zinc-400 hover:text-white"}`}
              >
                Search a Name
              </button>
            </div>
          </div>
        )}

            {viewMode === "create" && (

        <form onSubmit={handleSubmit} className="bg-zinc-950 border border-zinc-800 rounded-2xl p-6 space-y-5">
          <h2 className="text-lg font-semibold flex items-center gap-2"><Sparkles className="w-4 h-4 text-zinc-400" /> Create a Note</h2>

          <div className="grid md:grid-cols-2 gap-4">
            <input type="text" placeholder="To: (Recipient's Name)*" required value={recipient} onChange={(e) => setRecipient(e.target.value)} className="bg-black border border-zinc-800 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-white" />
            <input type="text" placeholder="Secret Clue (Optional)" value={clue} onChange={(e) => setClue(e.target.value)} className="bg-black border border-zinc-800 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-white" />
          </div>

          <textarea placeholder="Write your message here...*" required rows={4} value={content} onChange={(e) => setContent(e.target.value)} className="w-full bg-black border border-zinc-800 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-white" />

          <div className="space-y-2">
            <div className="relative">
              <Music className="w-4 h-4 absolute left-3.5 top-3.5 text-zinc-500" />
              <input type="text" placeholder= "Search a song or paste YouTube / Spotify / Anghami link..."
 value={songQuery} onChange={(e) => searchSongs(e.target.value)} className="w-full bg-black border border-zinc-800 rounded-xl pl-10 p-3 text-sm text-white focus:outline-none focus:border-white" />
            </div>
            {songs.length > 0 && !selectedSong && (
              <div className="bg-black border border-zinc-800 rounded-xl divide-y divide-zinc-900">
                {songs.map((song) => (
                  <button type="button" key={song.trackId} onClick={() => { setSelectedSong(song); setSongs([]); }} className="w-full flex items-center gap-3 p-2.5 hover:bg-zinc-900 text-left">
                    <img src={song.artworkUrl60} alt="" className="w-10 h-10 rounded" />
                    <div>
                      <p className="text-sm font-medium text-white">{song.trackName}</p>
                      <p className="text-xs text-zinc-400">{song.artistName}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
            {selectedSong && (
              <div className="flex items-center justify-between bg-zinc-900 border border-zinc-700 p-3 rounded-xl">
                <div className="flex items-center gap-3">
                  <img src={selectedSong.artworkUrl60} alt="" className="w-10 h-10 rounded" />
                  <div>
                    <p className="text-sm font-medium text-white">{selectedSong.trackName}</p>
                    <p className="text-xs text-zinc-400">{selectedSong.artistName}</p>
                  </div>
                </div>
                <button type="button" onClick={() => setSelectedSong(null)} className="text-xs text-zinc-400 hover:text-white underline">Change</button>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-xs text-zinc-400 flex items-center gap-1.5"><Palette className="w-3.5 h-3.5" /> Card Color</label>
            <div className="flex flex-wrap items-center gap-2.5">
              {COLOR_PRESETS.map((c) => (
                <button key={c.hex} type="button" onClick={() => setSelectedColor(c.hex)} style={{ backgroundColor: c.hex }} className={`w-7 h-7 rounded-full border ${selectedColor === c.hex ? "scale-125 border-white ring-2 ring-white/50" : "border-zinc-700"}`} />
              ))}
              <input type="color" value={selectedColor} onChange={(e) => setSelectedColor(e.target.value)} className="w-7 h-7 rounded-full bg-transparent cursor-pointer" />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-zinc-400 block mb-1">Start Song At (Seconds)</label>
              <input type="number" min="0" max="25" value={startTime} onChange={(e) => setStartTime(Number(e.target.value))} className="w-full bg-black border border-zinc-800 rounded-xl p-2.5 text-sm text-white" />
            </div>
            <div>
              <label className="text-xs text-zinc-400 block mb-1">Time Capsule (Optional)</label>
              <input type="datetime-local" value={unlockAt} onChange={(e) => setUnlockAt(e.target.value)} className="w-full bg-black border border-zinc-800 rounded-xl p-2.5 text-sm text-zinc-300" />
            </div>
          </div>

          <input type="text" placeholder="Highlight Lyric Line (Optional)" value={lyrics} onChange={(e) => setLyrics(e.target.value)} className="w-full bg-black border border-zinc-800 rounded-xl p-3 text-sm text-white" />

          <div className="grid md:grid-cols-2 gap-4">
            <input type="text" placeholder="Lock Question (Optional)" value={lockQuestion} onChange={(e) => setLockQuestion(e.target.value)} className="bg-black border border-zinc-800 rounded-xl p-3 text-sm text-white" />
            <input type="text" placeholder="Secret Answer" value={lockAnswer} onChange={(e) => setLockAnswer(e.target.value)} className="bg-black border border-zinc-800 rounded-xl p-3 text-sm text-white" />
          </div>

          <button type="submit" disabled={loading} className="w-full bg-white hover:bg-zinc-200 text-black font-semibold py-3.5 rounded-xl flex items-center justify-center gap-2 transition">
            <Send className="w-4 h-4" /> {loading ? "Creating..." : "Send into the Night"}
          </button>
        </form>
      )}
       {viewMode === "search" && (

        <section className="space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <h2 className="text-xl font-semibold">{searchRecipient.trim() ? `Notes for "${searchRecipient}"` : "Recent Midnight Notes"}</h2>
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 absolute left-3.5 top-3 text-zinc-500" />
              <input type="text" placeholder="Search a name..." value={searchRecipient} onChange={(e) => handleSearchChange(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-full pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:border-white" />
              {showSuggestions && suggestions.length > 0 && (
                <div className="absolute z-20 mt-2 w-full bg-zinc-950 border border-zinc-800 rounded-2xl overflow-hidden divide-y divide-zinc-900">
                  {suggestions.map((name, i) => (
                    <button key={i} type="button" onClick={() => { setSearchRecipient(name); setShowSuggestions(false); fetchMessages(name); }} className="w-full text-left px-4 py-2 text-sm hover:bg-white hover:text-black">
                      {name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            {messages.map((msg) => {
              const isTimeLocked = msg.unlock_at && new Date(msg.unlock_at) > new Date();
              const isLocked = Boolean(msg.lock_question) || isTimeLocked;
              const cardBg = msg.custom_color || "#09090b";
              const lightText = !isLightColor(cardBg);
              return (
                <Link key={msg.id} href={`/m/${msg.id}`} style={{ backgroundColor: cardBg }} className={`border border-white/15 rounded-2xl p-5 flex flex-col justify-between space-y-4 ${lightText ? "text-white" : "text-zinc-950"}`}>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-xs font-bold opacity-80">To: {msg.recipient}</span>
                      <div className="flex gap-2">{msg.lock_question && <Lock className="w-3.5 h-3.5" />}{isTimeLocked && <Clock className="w-3.5 h-3.5" />}</div>
                    </div>
                    <p className="text-sm line-clamp-3">{isLocked ? "Locked note. Click to unlock..." : msg.content}</p>
                  </div>
                  {msg.song_title && (
                    <div className="flex items-center gap-2.5 p-2 rounded-xl bg-black/25">
                      <img src={msg.song_cover} alt="" className="w-8 h-8 rounded" />
                      <div className="truncate"><p className="text-xs font-semibold truncate">{msg.song_title}</p><p className="text-[11px] opacity-75 truncate">{msg.song_artist}</p></div>
                    </div>
                  )}
                  {!isLocked && msg.replies?.length > 0 && (
                    <div className="rounded-xl p-2.5 bg-black/30 text-xs">
                      <p className="opacity-75 flex items-center gap-1"><MessageCircle className="w-3 h-3" /> {msg.replies.length} Replies</p>
                      <p className="truncate">“{msg.replies[msg.replies.length - 1].reply_text}”</p>
                    </div>
                  )}
                </Link>
              );
            })}
          </div>
        </section>
        )}

      </div>
    </main>
  );
}

