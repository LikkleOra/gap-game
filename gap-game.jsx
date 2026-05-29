import { useState, useEffect } from "react";

const ZONES = ["Money", "Health", "Social", "Craft", "Mental", "Purpose"];
const ENEMIES = [
  { id: "fog", name: "THE FOG", desc: "You don't know what to do.", kill: "Info, conversation, research. Move fast." },
  { id: "wall", name: "THE WALL", desc: "You know but aren't doing it.", kill: "Commitment, environment design, or just start for 2 mins." },
  { id: "leak", name: "THE LEAK", desc: "Doing it but results are draining.", kill: "Adjust strategy, not more effort." },
  { id: "mirage", name: "THE MIRAGE", desc: "Winning at the wrong target.", kill: "Go back to AIM. Be more honest about what you need." },
];

const XP_RULES = [
  { pts: 1, label: "Ran the loop on something stuck" },
  { pts: 2, label: "Identified the real gap, not the surface one" },
  { pts: 3, label: "Closed it — zone measurably moved" },
  { pts: 5, label: "Caught yourself solving the wrong problem mid-game" },
];

const STEPS = ["SCAN", "AIM", "LOCATE", "STRIKE"];

export default function GapGame() {
  const [screen, setScreen] = useState("home"); // home | loop | hud | xp | zones
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({ scan: "", aim: "", locate: "", enemy: "", strike: "" });
  const [zones, setZones] = useState(() => ZONES.reduce((a, z) => ({ ...a, [z]: 5 }), {}));
  const [xp, setXp] = useState(0);
  const [log, setLog] = useState([]);
  const [hudAnswer, setHudAnswer] = useState(null);
  const [addXp, setAddXp] = useState(null);
  const [flash, setFlash] = useState(false);

  const totalLevel = Math.floor(xp / 10) + 1;

  function awardXp(pts, reason) {
    setXp(x => x + pts);
    setAddXp({ pts, reason });
    setFlash(true);
    setTimeout(() => { setAddXp(null); setFlash(false); }, 2200);
  }

  function completeLoop() {
    const entry = { ...answers, date: new Date().toLocaleDateString(), xpGained: 0 };
    let gained = 1;
    if (answers.enemy) gained += 1;
    entry.xpGained = gained;
    setLog(l => [entry, ...l]);
    awardXp(gained, gained > 1 ? "Real gap identified" : "Loop completed");
    setStep(0);
    setAnswers({ scan: "", aim: "", locate: "", enemy: "", strike: "" });
    setScreen("done");
  }

  const navItems = [
    { id: "home", label: "HOME" },
    { id: "loop", label: "LOOP" },
    { id: "zones", label: "ZONES" },
    { id: "hud", label: "HUD" },
    { id: "xp", label: "XP" },
  ];

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0a0a0a",
      color: "#e8e4d9",
      fontFamily: "'Courier New', monospace",
      position: "relative",
      overflow: "hidden",
    }}>
      {/* Grain overlay */}
      <div style={{
        position: "fixed", inset: 0, opacity: 0.04, pointerEvents: "none", zIndex: 0,
        backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E\")",
      }} />

      {/* XP flash */}
      {addXp && (
        <div style={{
          position: "fixed", top: 24, right: 24, zIndex: 999,
          background: "#c8f542", color: "#0a0a0a",
          padding: "10px 18px", fontWeight: 700, fontSize: 13,
          letterSpacing: 2, border: "2px solid #c8f542",
          animation: "slideIn 0.3s ease",
        }}>
          +{addXp.pts} XP — {addXp.reason}
        </div>
      )}

      <style>{`
        @keyframes slideIn { from { transform: translateX(40px); opacity:0 } to { transform: translateX(0); opacity:1 } }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }
        textarea, input { background: transparent; border: none; border-bottom: 1px solid #333; color: #e8e4d9; font-family: 'Courier New', monospace; font-size: 13px; width: 100%; outline: none; resize: none; padding: 8px 0; }
        textarea::placeholder, input::placeholder { color: #444; }
        textarea:focus, input:focus { border-bottom-color: #c8f542; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: #111; } ::-webkit-scrollbar-thumb { background: #333; }
      `}</style>

      <div style={{ maxWidth: 680, margin: "0 auto", padding: "0 20px 100px", position: "relative", zIndex: 1 }}>

        {/* Header */}
        <div style={{ padding: "32px 0 24px", borderBottom: "1px solid #1e1e1e" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
            <div>
              <div style={{ fontSize: 11, letterSpacing: 4, color: "#555", marginBottom: 4 }}>SYSTEM ACTIVE</div>
              <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: -1 }}>THE GAP GAME</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 11, color: "#555", letterSpacing: 2 }}>LEVEL</div>
              <div style={{ fontSize: 32, color: "#c8f542", fontWeight: 700, lineHeight: 1 }}>{totalLevel}</div>
              <div style={{ fontSize: 11, color: "#555" }}>{xp} XP</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <div style={{ display: "flex", gap: 0, borderBottom: "1px solid #1e1e1e", marginBottom: 32 }}>
          {navItems.map(n => (
            <button key={n.id} onClick={() => { setScreen(n.id); setStep(0); }}
              style={{
                background: "none", border: "none", cursor: "pointer",
                padding: "14px 16px", fontSize: 11, letterSpacing: 3,
                color: screen === n.id ? "#c8f542" : "#444",
                borderBottom: screen === n.id ? "2px solid #c8f542" : "2px solid transparent",
                transition: "all 0.15s",
              }}>
              {n.label}
            </button>
          ))}
        </div>

        {/* HOME */}
        {screen === "home" && (
          <div>
            <div style={{ fontSize: 13, color: "#555", letterSpacing: 2, marginBottom: 32 }}>
              REAL → NEEDED → GAP → CLOSE → REPEAT
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 1, marginBottom: 32 }}>
              {[
                { stat: "DRIVE", desc: "Your fuel. Low = paralysis.", color: "#ff6b35" },
                { stat: "CLARITY", desc: "Your map. Low = spinning.", color: "#4fc3f7" },
                { stat: "SIGHT", desc: "Your radar. Low = wrong problem.", color: "#c8f542" },
              ].map(s => (
                <div key={s.stat} style={{ background: "#111", padding: "20px 16px", borderLeft: `3px solid ${s.color}` }}>
                  <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 3, color: s.color, marginBottom: 6 }}>{s.stat}</div>
                  <div style={{ fontSize: 11, color: "#666", lineHeight: 1.5 }}>{s.desc}</div>
                </div>
              ))}
            </div>

            <div style={{ background: "#111", padding: 24, marginBottom: 24 }}>
              <div style={{ fontSize: 11, color: "#555", letterSpacing: 3, marginBottom: 16 }}>ENEMY CLASSES</div>
              {ENEMIES.map(e => (
                <div key={e.id} style={{ display: "flex", gap: 12, marginBottom: 12, alignItems: "flex-start" }}>
                  <div style={{ fontSize: 11, color: "#c8f542", fontWeight: 700, minWidth: 100 }}>{e.name}</div>
                  <div style={{ fontSize: 11, color: "#666" }}>{e.desc}</div>
                </div>
              ))}
            </div>

            <button onClick={() => setScreen("loop")} style={{
              background: "#c8f542", color: "#0a0a0a", border: "none", cursor: "pointer",
              padding: "16px 32px", fontSize: 12, fontWeight: 700, letterSpacing: 3,
              fontFamily: "'Courier New', monospace", width: "100%",
            }}>
              RUN THE LOOP →
            </button>
          </div>
        )}

        {/* LOOP */}
        {screen === "loop" && (
          <div>
            {/* Progress */}
            <div style={{ display: "flex", gap: 4, marginBottom: 32 }}>
              {STEPS.map((s, i) => (
                <div key={s} style={{
                  flex: 1, padding: "8px 4px", textAlign: "center",
                  fontSize: 10, letterSpacing: 2,
                  background: i < step ? "#c8f542" : i === step ? "#1e1e1e" : "#111",
                  color: i < step ? "#0a0a0a" : i === step ? "#c8f542" : "#333",
                  fontWeight: i === step ? 700 : 400,
                  borderLeft: i === step ? "2px solid #c8f542" : "2px solid transparent",
                }}>
                  {s}
                </div>
              ))}
            </div>

            {step === 0 && (
              <div>
                <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>01 — SCAN</div>
                <div style={{ fontSize: 12, color: "#666", marginBottom: 24, lineHeight: 1.7 }}>
                  Which zone is decaying fastest? State the raw fact. No story, no excuse.
                </div>
                <div style={{ fontSize: 11, color: "#555", letterSpacing: 2, marginBottom: 8 }}>WHAT IS ACTUALLY HAPPENING?</div>
                <textarea rows={4} placeholder="e.g. I have no paying clients. I haven't shipped in 3 weeks."
                  value={answers.scan} onChange={e => setAnswers(a => ({ ...a, scan: e.target.value }))} />
                <button onClick={() => answers.scan.trim() && setStep(1)}
                  style={{ marginTop: 24, background: answers.scan.trim() ? "#c8f542" : "#1e1e1e", color: answers.scan.trim() ? "#0a0a0a" : "#444", border: "none", cursor: "pointer", padding: "12px 24px", fontSize: 11, fontWeight: 700, letterSpacing: 3, fontFamily: "'Courier New', monospace" }}>
                  NEXT →
                </button>
              </div>
            )}

            {step === 1 && (
              <div>
                <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>02 — AIM</div>
                <div style={{ fontSize: 12, color: "#666", marginBottom: 24, lineHeight: 1.7 }}>
                  What does +2 look like? Not perfect — just better. Specific enough to know if you hit it.
                </div>
                <div style={{ fontSize: 11, color: "#555", letterSpacing: 2, marginBottom: 8 }}>WHAT DOES GOOD LOOK LIKE HERE?</div>
                <textarea rows={4} placeholder="e.g. Two paying clients at R5,000/month by end of July."
                  value={answers.aim} onChange={e => setAnswers(a => ({ ...a, aim: e.target.value }))} />
                <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
                  <button onClick={() => setStep(0)} style={{ background: "none", border: "1px solid #333", cursor: "pointer", padding: "12px 24px", fontSize: 11, letterSpacing: 3, color: "#555", fontFamily: "'Courier New', monospace" }}>← BACK</button>
                  <button onClick={() => answers.aim.trim() && setStep(2)}
                    style={{ background: answers.aim.trim() ? "#c8f542" : "#1e1e1e", color: answers.aim.trim() ? "#0a0a0a" : "#444", border: "none", cursor: "pointer", padding: "12px 24px", fontSize: 11, fontWeight: 700, letterSpacing: 3, fontFamily: "'Courier New', monospace" }}>
                    NEXT →
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div>
                <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>03 — LOCATE</div>
                <div style={{ fontSize: 12, color: "#666", marginBottom: 24, lineHeight: 1.7 }}>
                  What enemy are you actually facing? Pick one. Be ruthless.
                </div>
                <div style={{ display: "grid", gap: 8, marginBottom: 24 }}>
                  {ENEMIES.map(e => (
                    <div key={e.id} onClick={() => setAnswers(a => ({ ...a, enemy: e.id }))}
                      style={{
                        padding: "16px 20px", cursor: "pointer",
                        background: answers.enemy === e.id ? "#1a2200" : "#111",
                        border: answers.enemy === e.id ? "1px solid #c8f542" : "1px solid #1e1e1e",
                        transition: "all 0.15s",
                      }}>
                      <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 2, color: answers.enemy === e.id ? "#c8f542" : "#e8e4d9", marginBottom: 4 }}>{e.name}</div>
                      <div style={{ fontSize: 11, color: "#666" }}>{e.desc}</div>
                      {answers.enemy === e.id && <div style={{ fontSize: 11, color: "#c8f542", marginTop: 8 }}>KILL IT: {e.kill}</div>}
                    </div>
                  ))}
                </div>
                <div style={{ fontSize: 11, color: "#555", letterSpacing: 2, marginBottom: 8 }}>YOUR SPECIFIC GAP</div>
                <textarea rows={3} placeholder="Describe exactly what's blocking you..."
                  value={answers.locate} onChange={e => setAnswers(a => ({ ...a, locate: e.target.value }))} />
                <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
                  <button onClick={() => setStep(1)} style={{ background: "none", border: "1px solid #333", cursor: "pointer", padding: "12px 24px", fontSize: 11, letterSpacing: 3, color: "#555", fontFamily: "'Courier New', monospace" }}>← BACK</button>
                  <button onClick={() => (answers.enemy && answers.locate.trim()) && setStep(3)}
                    style={{ background: (answers.enemy && answers.locate.trim()) ? "#c8f542" : "#1e1e1e", color: (answers.enemy && answers.locate.trim()) ? "#0a0a0a" : "#444", border: "none", cursor: "pointer", padding: "12px 24px", fontSize: 11, fontWeight: 700, letterSpacing: 3, fontFamily: "'Courier New', monospace" }}>
                    NEXT →
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div>
                <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>04 — STRIKE</div>
                <div style={{ fontSize: 12, color: "#666", marginBottom: 24, lineHeight: 1.7 }}>
                  One thing. Small, direct, immediate. Not five things. One.
                </div>
                <div style={{ fontSize: 11, color: "#555", letterSpacing: 2, marginBottom: 8 }}>THE ONE MOVE</div>
                <textarea rows={4} placeholder="e.g. Send cold outreach to 3 prospects today before 2pm."
                  value={answers.strike} onChange={e => setAnswers(a => ({ ...a, strike: e.target.value }))} />
                <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
                  <button onClick={() => setStep(2)} style={{ background: "none", border: "1px solid #333", cursor: "pointer", padding: "12px 24px", fontSize: 11, letterSpacing: 3, color: "#555", fontFamily: "'Courier New', monospace" }}>← BACK</button>
                  <button onClick={() => answers.strike.trim() && completeLoop()}
                    style={{ background: answers.strike.trim() ? "#c8f542" : "#1e1e1e", color: answers.strike.trim() ? "#0a0a0a" : "#444", border: "none", cursor: "pointer", padding: "12px 24px", fontSize: 11, fontWeight: 700, letterSpacing: 3, fontFamily: "'Courier New', monospace" }}>
                    LOCK IT IN ✓
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* DONE */}
        {screen === "done" && (
          <div style={{ textAlign: "center", padding: "40px 0" }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>⚡</div>
            <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>LOOP COMPLETE</div>
            <div style={{ fontSize: 12, color: "#555", marginBottom: 32 }}>Gap identified. Strike committed. Now move.</div>
            {log[0] && (
              <div style={{ background: "#111", padding: 24, textAlign: "left", marginBottom: 24 }}>
                <div style={{ fontSize: 11, color: "#555", letterSpacing: 3, marginBottom: 16 }}>YOUR RUN</div>
                <div style={{ marginBottom: 12 }}>
                  <div style={{ fontSize: 10, color: "#555", marginBottom: 4 }}>REAL</div>
                  <div style={{ fontSize: 12, color: "#e8e4d9" }}>{log[0].scan}</div>
                </div>
                <div style={{ marginBottom: 12 }}>
                  <div style={{ fontSize: 10, color: "#555", marginBottom: 4 }}>NEEDED</div>
                  <div style={{ fontSize: 12, color: "#e8e4d9" }}>{log[0].aim}</div>
                </div>
                <div style={{ marginBottom: 12 }}>
                  <div style={{ fontSize: 10, color: "#555", marginBottom: 4 }}>ENEMY</div>
                  <div style={{ fontSize: 12, color: "#c8f542" }}>{ENEMIES.find(e => e.id === log[0].enemy)?.name || "—"}</div>
                </div>
                <div>
                  <div style={{ fontSize: 10, color: "#555", marginBottom: 4 }}>STRIKE</div>
                  <div style={{ fontSize: 12, color: "#e8e4d9" }}>{log[0].strike}</div>
                </div>
              </div>
            )}
            <button onClick={() => setScreen("loop")} style={{
              background: "#c8f542", color: "#0a0a0a", border: "none", cursor: "pointer",
              padding: "16px 32px", fontSize: 12, fontWeight: 700, letterSpacing: 3,
              fontFamily: "'Courier New', monospace", width: "100%",
            }}>
              RUN AGAIN →
            </button>
          </div>
        )}

        {/* ZONES */}
        {screen === "zones" && (
          <div>
            <div style={{ fontSize: 11, color: "#555", letterSpacing: 3, marginBottom: 24 }}>ZONE HEALTH — drag to adjust</div>
            {ZONES.map(z => (
              <div key={z} style={{ marginBottom: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                  <div style={{ fontSize: 12, letterSpacing: 2 }}>{z.toUpperCase()}</div>
                  <div style={{ fontSize: 12, color: zones[z] >= 7 ? "#c8f542" : zones[z] >= 4 ? "#ff9500" : "#ff4444" }}>
                    {zones[z]}/10
                  </div>
                </div>
                <div style={{ position: "relative", height: 4, background: "#1e1e1e", cursor: "pointer" }}
                  onClick={e => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const val = Math.max(1, Math.min(10, Math.round(((e.clientX - rect.left) / rect.width) * 10)));
                    setZones(z2 => ({ ...z2, [z]: val }));
                  }}>
                  <div style={{
                    height: "100%", width: `${zones[z] * 10}%`,
                    background: zones[z] >= 7 ? "#c8f542" : zones[z] >= 4 ? "#ff9500" : "#ff4444",
                    transition: "width 0.2s",
                  }} />
                </div>
              </div>
            ))}
            <div style={{ marginTop: 32, padding: 16, background: "#111", fontSize: 11, color: "#555", lineHeight: 1.8 }}>
              Lowest zone: <span style={{ color: "#ff4444" }}>
                {Object.entries(zones).sort(([,a],[,b]) => a-b)[0][0].toUpperCase()}
              </span> — that's where to run the loop next.
            </div>
          </div>
        )}

        {/* HUD */}
        {screen === "hud" && (
          <div style={{ textAlign: "center", padding: "40px 0" }}>
            <div style={{ fontSize: 14, color: "#555", letterSpacing: 3, marginBottom: 32 }}>DAILY HUD CHECK</div>
            <div style={{ fontSize: 28, fontWeight: 700, marginBottom: 48, lineHeight: 1.4 }}>
              Am I closing the<br />right gap today?
            </div>
            <div style={{ display: "flex", gap: 16 }}>
              <button onClick={() => { setHudAnswer("yes"); awardXp(1, "Daily HUD — in the game"); }}
                style={{
                  flex: 1, padding: "24px", background: hudAnswer === "yes" ? "#c8f542" : "#111",
                  color: hudAnswer === "yes" ? "#0a0a0a" : "#e8e4d9",
                  border: "none", cursor: "pointer", fontSize: 13, fontWeight: 700, letterSpacing: 3,
                  fontFamily: "'Courier New', monospace",
                }}>
                YES<br /><span style={{ fontSize: 10, fontWeight: 400, opacity: 0.7 }}>PLAY ON</span>
              </button>
              <button onClick={() => { setHudAnswer("no"); setScreen("loop"); }}
                style={{
                  flex: 1, padding: "24px", background: hudAnswer === "no" ? "#ff4444" : "#111",
                  color: "#e8e4d9", border: "none", cursor: "pointer", fontSize: 13, fontWeight: 700, letterSpacing: 3,
                  fontFamily: "'Courier New', monospace",
                }}>
                NO<br /><span style={{ fontSize: 10, fontWeight: 400, opacity: 0.7 }}>RUN THE LOOP</span>
              </button>
            </div>
            {hudAnswer === "yes" && (
              <div style={{ marginTop: 32, fontSize: 12, color: "#c8f542" }}>You're in the game. Keep moving.</div>
            )}
          </div>
        )}

        {/* XP */}
        {screen === "xp" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32 }}>
              <div>
                <div style={{ fontSize: 11, color: "#555", letterSpacing: 3 }}>TOTAL XP</div>
                <div style={{ fontSize: 48, fontWeight: 700, color: "#c8f542", lineHeight: 1 }}>{xp}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 11, color: "#555", letterSpacing: 3 }}>LEVEL</div>
                <div style={{ fontSize: 48, fontWeight: 700, lineHeight: 1 }}>{totalLevel}</div>
              </div>
            </div>

            <div style={{ background: "#111", padding: 20, marginBottom: 24 }}>
              <div style={{ fontSize: 11, color: "#555", letterSpacing: 3, marginBottom: 16 }}>HOW TO EARN</div>
              {XP_RULES.map(r => (
                <div key={r.pts} style={{ display: "flex", gap: 16, marginBottom: 12, alignItems: "center" }}>
                  <div style={{ fontSize: 16, fontWeight: 700, color: "#c8f542", minWidth: 32 }}>+{r.pts}</div>
                  <div style={{ fontSize: 11, color: "#666" }}>{r.label}</div>
                </div>
              ))}
            </div>

            <div style={{ fontSize: 11, color: "#555", letterSpacing: 3, marginBottom: 16 }}>AWARD XP MANUALLY</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              {XP_RULES.map(r => (
                <button key={r.pts} onClick={() => awardXp(r.pts, r.label)}
                  style={{
                    background: "#111", border: "1px solid #1e1e1e", cursor: "pointer",
                    padding: "14px", textAlign: "left", fontFamily: "'Courier New', monospace",
                  }}>
                  <div style={{ fontSize: 16, color: "#c8f542", fontWeight: 700 }}>+{r.pts} XP</div>
                  <div style={{ fontSize: 10, color: "#555", marginTop: 4, lineHeight: 1.4 }}>{r.label}</div>
                </button>
              ))}
            </div>

            {log.length > 0 && (
              <div style={{ marginTop: 32 }}>
                <div style={{ fontSize: 11, color: "#555", letterSpacing: 3, marginBottom: 16 }}>LOOP HISTORY</div>
                {log.map((entry, i) => (
                  <div key={i} style={{ background: "#111", padding: "12px 16px", marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div style={{ fontSize: 11, color: "#666" }}>{entry.scan?.slice(0, 50)}...</div>
                    <div style={{ fontSize: 11, color: "#c8f542", fontWeight: 700 }}>+{entry.xpGained} XP</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
