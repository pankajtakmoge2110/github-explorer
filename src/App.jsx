import { useState, useEffect, useCallback } from "react";
import {
  Search, Star, GitFork, Eye, Clock,
  Bookmark, BookmarkCheck, StickyNote,
  X, Code2, AlertCircle, BarChart3,
  ChevronDown, ExternalLink, Tag
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell
} from "recharts";

// ─── CONSTANTS ───────────────────────────────────────────
const COLORS = ["#00d4ff","#7c3aed","#10b981","#f59e0b","#ef4444","#ec4899","#06b6d4","#84cc16"];

const LANGUAGES = ["All","JavaScript","Python","TypeScript","Go","Rust","Java","C++","Ruby","Swift"];

const SORT_OPTIONS = [
  { value: "stars",   label: "⭐ Stars"   },
  { value: "forks",   label: "🍴 Forks"   },
  { value: "updated", label: "🕐 Updated" },
];

const TOPICS = ["machine-learning","web","cli","api","database","devops","security","mobile","game"];

// ─── HELPERS ─────────────────────────────────────────────
function formatNum(n) {
  if (n >= 1000) return (n / 1000).toFixed(1) + "k";
  return n;
}

function timeAgo(dateStr) {
  const diff = (Date.now() - new Date(dateStr)) / 1000;
  if (diff < 3600)    return Math.floor(diff / 60)      + "m ago";
  if (diff < 86400)   return Math.floor(diff / 3600)    + "h ago";
  if (diff < 2592000) return Math.floor(diff / 86400)   + "d ago";
  if (diff < 31536000)return Math.floor(diff / 2592000) + "mo ago";
  return Math.floor(diff / 31536000) + "y ago";
}

// ─── MAIN APP ────────────────────────────────────────────
export default function App() {

  // State
  const [inputVal,        setInputVal]        = useState("stars:>10000");
  const [query,           setQuery]           = useState("stars:>10000");
  const [language,        setLanguage]        = useState("All");
  const [sort,            setSort]            = useState("stars");
  const [selectedTopics,  setSelectedTopics]  = useState([]);
  const [repos,           setRepos]           = useState([]);
  const [loading,         setLoading]         = useState(false);
  const [error,           setError]           = useState("");
  const [page,            setPage]            = useState(1);
  const [totalCount,      setTotalCount]      = useState(0);
  const [activeTab,       setActiveTab]       = useState("repos");
  const [chartData,       setChartData]       = useState([]);
  const [langDistrib,     setLangDistrib]     = useState([]);
  const [bookmarks,       setBookmarks]       = useState(() => JSON.parse(localStorage.getItem("gh_bookmarks") || "{}"));
  const [notes,           setNotes]           = useState(() => JSON.parse(localStorage.getItem("gh_notes")     || "{}"));
  const [noteModal,       setNoteModal]       = useState(null);
  const [noteText,        setNoteText]        = useState("");

  // ── Fetch ──────────────────────────────────────────────
  const fetchRepos = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      let q = query || "stars:>1000";
      if (language !== "All")        q += `+language:${language}`;
      if (selectedTopics.length > 0) q += selectedTopics.map(t => `+topic:${t}`).join("");

      const url =
        `https://api.github.com/search/repositories` +
        `?q=${encodeURIComponent(q)}&sort=${sort}&order=desc&per_page=12&page=${page}`;

    const res = await fetch(url, {
      headers: {
       Accept: "application/vnd.github.v3+json",
       Authorization:`Bearer ${import.meta.env.VITE_GITHUB_TOKEN}`,
     },
    });

      if (!res.ok) throw new Error(`GitHub API error ${res.status}: ${res.statusText}`);

      const data = await res.json();
      setRepos(data.items || []);
      setTotalCount(data.total_count || 0);

      const top8 = (data.items || []).slice(0, 8);
      setChartData(top8.map(r => ({
        name:  r.name.slice(0, 12),
        stars: r.stargazers_count,
        forks: r.forks_count,
      })));

      const langMap = {};
      (data.items || []).forEach(r => {
        if (r.language) langMap[r.language] = (langMap[r.language] || 0) + 1;
      });
      setLangDistrib(Object.entries(langMap).map(([name, value]) => ({ name, value })));

    } catch (e) {
      setError(e.message);
    }
    setLoading(false);
  }, [query, language, sort, page, selectedTopics]);

  useEffect(() => { fetchRepos(); }, [fetchRepos]);

  // ── Bookmark helpers ───────────────────────────────────
  const toggleBookmark = (repo) => {
    const updated = { ...bookmarks };
    if (updated[repo.id]) delete updated[repo.id];
    else updated[repo.id] = repo;
    setBookmarks(updated);
    localStorage.setItem("gh_bookmarks", JSON.stringify(updated));
  };

  // ── Note helpers ───────────────────────────────────────
  const openNote = (repo) => {
    setNoteModal(repo);
    setNoteText(notes[repo.id] || "");
  };
  const saveNote = () => {
    const updated = { ...notes, [noteModal.id]: noteText };
    setNotes(updated);
    localStorage.setItem("gh_notes", JSON.stringify(updated));
    setNoteModal(null);
  };

  // ── Topic toggle ───────────────────────────────────────
  const toggleTopic = (t) => {
    setSelectedTopics(prev =>
      prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t]
    );
    setPage(1);
  };

  const bookmarkedList = Object.values(bookmarks);

  // ── Styles (inline) ────────────────────────────────────
  const S = {
    card: {
      background: "#111118", border: "1px solid #1e1e2e",
      borderRadius: 14, padding: 20, position: "relative",
      transition: "border-color 0.2s",
    },
    iconBtn: (active, activeColor) => ({
      width: 30, height: 30, borderRadius: 8,
      border: "1px solid #1e1e2e", cursor: "pointer",
      display: "flex", alignItems: "center", justifyContent: "center",
      background: active ? `rgba(${activeColor},0.15)` : "transparent",
      color:      active ? `rgb(${activeColor})`       : "#64748b",
    }),
    select: {
      appearance: "none", padding: "8px 32px 8px 12px",
      background: "#111118", border: "1px solid #1e1e2e",
      borderRadius: 8, color: "#e2e8f0",
      fontFamily: "inherit", fontSize: 13,
      cursor: "pointer", outline: "none",
    },
  };

  // ────────────────────────────────────────────────────────
  return (
    <div style={{ fontFamily: "'Syne', sans-serif", background: "#0a0a0f", minHeight: "100vh" }}>

      {/* ── HEADER ── */}
      <header style={{
        borderBottom: "1px solid #1e1e2e", padding: "0 2rem",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        height: 64, position: "sticky", top: 0, zIndex: 100,
        background: "rgba(10,10,15,0.95)", backdropFilter: "blur(12px)",
      }}>
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: "linear-gradient(135deg,#7c3aed,#00d4ff)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <Code2 size={20} color="#fff" />
          </div>
          <span style={{ fontWeight: 800, fontSize: 20, letterSpacing: "-0.5px" }}>
            GitExplorer
          </span>
        </div>

        {/* Tabs */}
        <nav style={{ display: "flex", gap: 4 }}>
          {[
            ["repos",     "🔍 Explore"],
            ["analytics", "📊 Analytics"],
            ["bookmarks", `🔖 Saved (${bookmarkedList.length})`],
          ].map(([id, label]) => (
            <button key={id} onClick={() => setActiveTab(id)} style={{
              padding: "6px 16px", borderRadius: 8, border: "none",
              cursor: "pointer", fontWeight: 600, fontSize: 13,
              transition: "all 0.2s",
              background: activeTab === id ? "#7c3aed" : "transparent",
              color:      activeTab === id ? "#fff"    : "#94a3b8",
            }}>
              {label}
            </button>
          ))}
        </nav>
      </header>

      {/* ── MAIN ── */}
      <main style={{ maxWidth: 1280, margin: "0 auto", padding: "2rem" }}>

        {/* Search + Filters — shown on Explore & Analytics */}
        {(activeTab === "repos" || activeTab === "analytics") && (
          <div style={{ marginBottom: 24 }}>

            {/* Search bar */}
            <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
              <div style={{ flex: 1, position: "relative" }}>
                <Search size={16} style={{
                  position: "absolute", left: 14, top: "50%",
                  transform: "translateY(-50%)", color: "#64748b",
                }} />
                <input
                  value={inputVal}
                  onChange={e => setInputVal(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && (setQuery(inputVal), setPage(1))}
                  placeholder="Search repos… e.g. react, machine-learning"
                  style={{
                    width: "100%", padding: "12px 14px 12px 40px",
                    background: "#111118", border: "1px solid #1e1e2e",
                    borderRadius: 10, color: "#e2e8f0",
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 13, outline: "none",
                  }}
                />
              </div>
              <button
                onClick={() => { setQuery(inputVal); setPage(1); }}
                style={{
                  padding: "12px 24px",
                  background: "linear-gradient(135deg,#7c3aed,#5b21b6)",
                  border: "none", borderRadius: 10, color: "#fff",
                  fontWeight: 700, cursor: "pointer", fontSize: 14,
                }}>
                Search
              </button>
            </div>

            {/* Filters row */}
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>

              {/* Language dropdown */}
              <div style={{ position: "relative" }}>
                <select value={language}
                  onChange={e => { setLanguage(e.target.value); setPage(1); }}
                  style={S.select}>
                  {LANGUAGES.map(l => <option key={l}>{l}</option>)}
                </select>
                <ChevronDown size={14} style={{
                  position: "absolute", right: 8, top: "50%",
                  transform: "translateY(-50%)", color: "#64748b", pointerEvents: "none",
                }} />
              </div>

              {/* Sort dropdown */}
              <div style={{ position: "relative" }}>
                <select value={sort}
                  onChange={e => { setSort(e.target.value); setPage(1); }}
                  style={S.select}>
                  {SORT_OPTIONS.map(o =>
                    <option key={o.value} value={o.value}>{o.label}</option>
                  )}
                </select>
                <ChevronDown size={14} style={{
                  position: "absolute", right: 8, top: "50%",
                  transform: "translateY(-50%)", color: "#64748b", pointerEvents: "none",
                }} />
              </div>

              {/* Topic pills */}
              {TOPICS.map(t => (
                <button key={t} onClick={() => toggleTopic(t)} style={{
                  padding: "6px 12px", borderRadius: 20, cursor: "pointer", fontSize: 12,
                  display: "flex", alignItems: "center", gap: 4,
                  border: `1px solid ${selectedTopics.includes(t) ? "#7c3aed" : "#1e1e2e"}`,
                  background: selectedTopics.includes(t) ? "rgba(124,58,237,0.2)" : "transparent",
                  color:      selectedTopics.includes(t) ? "#a78bfa"              : "#64748b",
                }}>
                  <Tag size={10} /> {t}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ── Loading ── */}
        {loading && (
          <div style={{ textAlign: "center", padding: "60px 0" }}>
            <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
            <div style={{
              width: 40, height: 40, margin: "0 auto 16px",
              border: "3px solid #1e1e2e", borderTop: "3px solid #7c3aed",
              borderRadius: "50%", animation: "spin 0.8s linear infinite",
            }} />
            <p style={{ color: "#64748b" }}>Fetching repositories…</p>
          </div>
        )}

        {/* ── Error ── */}
        {error && (
          <div style={{
            background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)",
            borderRadius: 10, padding: 16,
            display: "flex", gap: 10, alignItems: "center", marginBottom: 20,
          }}>
            <AlertCircle size={18} color="#ef4444" />
            <span style={{ color: "#fca5a5", fontSize: 14 }}>{error}</span>
          </div>
        )}

        {/* ════════════════════════════════════════
            TAB: REPOS
        ════════════════════════════════════════ */}
        {activeTab === "repos" && !loading && (
          <>
            {totalCount > 0 && (
              <p style={{ color: "#64748b", fontSize: 13, marginBottom: 16 }}>
                Found <strong style={{ color: "#a78bfa" }}>{totalCount.toLocaleString()}</strong> repositories
              </p>
            )}

            {/* Repo grid */}
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(340px,1fr))",
              gap: 16,
            }}>
              {repos.map(repo => (
                <div key={repo.id}
                  style={S.card}
                  onMouseEnter={e => e.currentTarget.style.borderColor = "#7c3aed"}
                  onMouseLeave={e => e.currentTarget.style.borderColor = "#1e1e2e"}>

                  {/* Action buttons */}
                  <div style={{ position: "absolute", top: 14, right: 14, display: "flex", gap: 6 }}>
                    <button onClick={() => openNote(repo)} style={S.iconBtn(!!notes[repo.id], "16,185,129")}>
                      <StickyNote size={14} />
                    </button>
                    <button onClick={() => toggleBookmark(repo)} style={S.iconBtn(!!bookmarks[repo.id], "245,158,11")}>
                      {bookmarks[repo.id] ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}
                    </button>
                  </div>

                  {/* Owner + name */}
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10, paddingRight: 70 }}>
                    <img src={repo.owner.avatar_url} alt=""
                      style={{ width: 28, height: 28, borderRadius: 8 }} />
                    <div>
                      <div style={{ fontSize: 11, color: "#64748b" }}>{repo.owner.login}</div>
                      <a href={repo.html_url} target="_blank" rel="noreferrer"
                        style={{ fontWeight: 700, fontSize: 15, display: "flex", alignItems: "center", gap: 4 }}>
                        {repo.name} <ExternalLink size={11} color="#64748b" />
                      </a>
                    </div>
                  </div>

                  {/* Description */}
                  <p style={{ fontSize: 13, color: "#94a3b8", lineHeight: 1.5, marginBottom: 14, minHeight: 40 }}>
                    {repo.description
                      ? repo.description.slice(0, 100) + (repo.description.length > 100 ? "…" : "")
                      : "No description"}
                  </p>

                  {/* Topic tags */}
                  {repo.topics?.length > 0 && (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginBottom: 12 }}>
                      {repo.topics.slice(0, 4).map(t => (
                        <span key={t} style={{
                          padding: "2px 8px", fontSize: 11, borderRadius: 20,
                          background: "rgba(124,58,237,0.15)",
                          border: "1px solid rgba(124,58,237,0.3)", color: "#a78bfa",
                        }}>{t}</span>
                      ))}
                    </div>
                  )}

                  {/* Stats row */}
                  <div style={{ display: "flex", gap: 16, fontSize: 12, color: "#64748b" }}>
                    <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                      <Star size={12} color="#f59e0b" />{formatNum(repo.stargazers_count)}
                    </span>
                    <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                      <GitFork size={12} />{formatNum(repo.forks_count)}
                    </span>
                    <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                      <Eye size={12} />{formatNum(repo.watchers_count)}
                    </span>
                    <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                      <Clock size={12} />{timeAgo(repo.updated_at)}
                    </span>
                    {repo.language && (
                      <span style={{
                        marginLeft: "auto", padding: "2px 8px",
                        background: "#1e1e2e", borderRadius: 12,
                        fontFamily: "'JetBrains Mono', monospace",
                      }}>{repo.language}</span>
                    )}
                  </div>

                  {/* Note preview */}
                  {notes[repo.id] && (
                    <div style={{
                      marginTop: 10, padding: "8px 10px", borderRadius: 8, fontSize: 12,
                      background: "rgba(16,185,129,0.08)",
                      border: "1px solid rgba(16,185,129,0.2)", color: "#6ee7b7", fontStyle: "italic",
                    }}>
                      📝 {notes[repo.id].slice(0, 80)}{notes[repo.id].length > 80 ? "…" : ""}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Pagination */}
            {repos.length > 0 && (
              <div style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: 32 }}>
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                  style={{
                    padding: "8px 20px", borderRadius: 8,
                    border: "1px solid #1e1e2e", background: "transparent",
                    color: page === 1 ? "#334155" : "#e2e8f0",
                    cursor: page === 1 ? "not-allowed" : "pointer",
                  }}>← Prev</button>
                <span style={{ padding: "8px 16px", color: "#64748b", fontSize: 14 }}>Page {page}</span>
                <button onClick={() => setPage(p => p + 1)}
                  style={{
                    padding: "8px 20px", borderRadius: 8,
                    border: "1px solid #1e1e2e", background: "transparent",
                    color: "#e2e8f0", cursor: "pointer",
                  }}>Next →</button>
              </div>
            )}
          </>
        )}

        {/* ════════════════════════════════════════
            TAB: ANALYTICS
        ════════════════════════════════════════ */}
        {activeTab === "analytics" && !loading && repos.length > 0 && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>

            {/* Bar chart */}
            <div style={S.card}>
              <h3 style={{ margin: "0 0 20px", fontSize: 15, fontWeight: 700, display: "flex", alignItems: "center", gap: 8 }}>
                <BarChart3 size={16} color="#7c3aed" /> Stars & Forks
              </h3>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={chartData} margin={{ left: -10 }}>
                  <XAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 11 }} />
                  <YAxis tick={{ fill: "#64748b", fontSize: 11 }} tickFormatter={formatNum} />
                  <Tooltip
                    contentStyle={{ background: "#0a0a0f", border: "1px solid #1e1e2e", borderRadius: 8, color: "#e2e8f0" }}
                    formatter={formatNum}
                  />
                  <Bar dataKey="stars" fill="#7c3aed" radius={[4,4,0,0]} />
                  <Bar dataKey="forks" fill="#00d4ff" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
              <div style={{ display: "flex", gap: 20, justifyContent: "center", marginTop: 8 }}>
                <span style={{ fontSize: 12, color: "#a78bfa", display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ width: 10, height: 10, background: "#7c3aed", borderRadius: 2, display: "inline-block" }} /> Stars
                </span>
                <span style={{ fontSize: 12, color: "#67e8f9", display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ width: 10, height: 10, background: "#00d4ff", borderRadius: 2, display: "inline-block" }} /> Forks
                </span>
              </div>
            </div>

            {/* Pie chart */}
            <div style={S.card}>
              <h3 style={{ margin: "0 0 20px", fontSize: 15, fontWeight: 700, display: "flex", alignItems: "center", gap: 8 }}>
                <Code2 size={16} color="#00d4ff" /> Language Distribution
              </h3>
              {langDistrib.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie data={langDistrib} cx="50%" cy="50%" outerRadius={100}
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      labelLine={{ stroke: "#1e1e2e" }}>
                      {langDistrib.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ background: "#0a0a0f", border: "1px solid #1e1e2e", borderRadius: 8 }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <p style={{ color: "#64748b", textAlign: "center", marginTop: 80 }}>No language data</p>
              )}
            </div>

            {/* Summary stats */}
            <div style={{ ...S.card, gridColumn: "1 / -1" }}>
              <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 700 }}>📊 Summary Stats</h3>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16 }}>
                {[
                  { label: "Total Results", value: totalCount.toLocaleString(),                                                         color: "#7c3aed" },
                  { label: "Avg Stars",     value: formatNum(Math.round(repos.reduce((a,r) => a + r.stargazers_count, 0) / repos.length)), color: "#f59e0b" },
                  { label: "Avg Forks",     value: formatNum(Math.round(repos.reduce((a,r) => a + r.forks_count,      0) / repos.length)), color: "#00d4ff" },
                  { label: "Open Issues",   value: formatNum(repos.reduce((a,r) => a + r.open_issues_count, 0)),                          color: "#ef4444" },
                ].map(s => (
                  <div key={s.label} style={{
                    textAlign: "center", padding: 16,
                    background: "#0a0a0f", borderRadius: 10, border: "1px solid #1e1e2e",
                  }}>
                    <div style={{ fontSize: 28, fontWeight: 800, color: s.color }}>{s.value}</div>
                    <div style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════
            TAB: BOOKMARKS
        ════════════════════════════════════════ */}
        {activeTab === "bookmarks" && (
          <div>
            <h2 style={{ fontWeight: 800, fontSize: 20, marginBottom: 20 }}>🔖 Saved Repositories</h2>
            {bookmarkedList.length === 0 ? (
              <div style={{ textAlign: "center", padding: "80px 0", color: "#64748b" }}>
                <Bookmark size={40} style={{ margin: "0 auto 16px", opacity: 0.3 }} />
                <p>No bookmarks yet. Save repos from the Explore tab!</p>
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(320px,1fr))", gap: 16 }}>
                {bookmarkedList.map(repo => (
                  <div key={repo.id} style={S.card}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                      <a href={repo.html_url} target="_blank" rel="noreferrer"
                        style={{ fontWeight: 700, fontSize: 15 }}>{repo.full_name}</a>
                      <button onClick={() => toggleBookmark(repo)}
                        style={{ background: "none", border: "none", color: "#f59e0b", cursor: "pointer" }}>
                        <BookmarkCheck size={16} />
                      </button>
                    </div>
                    <p style={{ fontSize: 13, color: "#94a3b8", marginBottom: 12 }}>
                      {repo.description?.slice(0, 90) || "No description"}
                    </p>
                    <div style={{ display: "flex", gap: 12, fontSize: 12, color: "#64748b" }}>
                      <span><Star size={12} color="#f59e0b" style={{ verticalAlign: "middle" }} /> {formatNum(repo.stargazers_count)}</span>
                      <span><GitFork size={12} style={{ verticalAlign: "middle" }} /> {formatNum(repo.forks_count)}</span>
                    </div>
                    {notes[repo.id] && (
                      <div style={{
                        marginTop: 10, padding: "8px 10px", borderRadius: 8,
                        fontSize: 12, color: "#6ee7b7", fontStyle: "italic",
                        background: "rgba(16,185,129,0.08)",
                      }}>📝 {notes[repo.id]}</div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </main>

      {/* ── NOTE MODAL ── */}
      {noteModal && (
        <div
          onClick={e => e.target === e.currentTarget && setNoteModal(null)}
          style={{
            position: "fixed", inset: 0, zIndex: 200,
            background: "rgba(0,0,0,0.7)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
          <div style={{
            background: "#111118", border: "1px solid #1e1e2e",
            borderRadius: 16, padding: 24, width: 400,
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
              <h3 style={{ margin: 0, fontSize: 15 }}>📝 Note for {noteModal.name}</h3>
              <button onClick={() => setNoteModal(null)}
                style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer" }}>
                <X size={18} />
              </button>
            </div>
            <textarea
              value={noteText}
              onChange={e => setNoteText(e.target.value)}
              placeholder="Write your notes here…"
              style={{
                width: "100%", height: 120, resize: "none", outline: "none",
                background: "#0a0a0f", border: "1px solid #1e1e2e", borderRadius: 10,
                color: "#e2e8f0", padding: 12,
                fontFamily: "'JetBrains Mono', monospace", fontSize: 13,
              }}
            />
            <div style={{ display: "flex", gap: 8, marginTop: 12, justifyContent: "flex-end" }}>
              <button onClick={() => setNoteModal(null)} style={{
                padding: "8px 16px", borderRadius: 8,
                border: "1px solid #1e1e2e", background: "transparent",
                color: "#94a3b8", cursor: "pointer",
              }}>Cancel</button>
              <button onClick={saveNote} style={{
                padding: "8px 16px", borderRadius: 8, border: "none",
                background: "#7c3aed", color: "#fff", fontWeight: 600, cursor: "pointer",
              }}>Save Note</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}