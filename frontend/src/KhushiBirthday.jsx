import React, { useState, useRef, useEffect } from "react";
import { Heart, Sparkles, Camera, Plus, Loader2, X } from "lucide-react";

const API_BASE = "https://khushi23.onrender.com";

export default function KhushiBirthday() {
  const [stage, setStage] = useState("ask"); // ask -> door -> memories
  const [doorsOpen, setDoorsOpen] = useState(false);
  const [cakePhase, setCakePhase] = useState("hidden"); // hidden -> idle -> cutting -> done
  const [candlesLit, setCandlesLit] = useState(true);
  const [blowingSmoke, setBlowingSmoke] = useState(false);
  const [showMsg, setShowMsg] = useState(false);
  const [noPos, setNoPos] = useState(null);
  const [dodging, setDodging] = useState(false);
  const [memories, setMemories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploadingId, setUploadingId] = useState(null);
  const [openMemory, setOpenMemory] = useState(null); // memory object shown in lightbox

  const noBtnRef = useRef(null);
  const fileInputRef = useRef(null);

  // ---- load saved memories from backend once we reach that stage ----
  useEffect(() => {
    if (stage !== "memories") return;
    setLoading(true);
    fetch(`${API_BASE}/api/memories`)
      .then((r) => r.json())
      .then((data) => setMemories(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [stage]);

  const dodge = () => {
    setDodging(true);
    const btnW = 130;
    const btnH = 54;
    const margin = 24;
    const maxX = window.innerWidth - btnW - margin;
    const maxY = window.innerHeight - btnH - margin;
    setNoPos({
      left: Math.max(margin, Math.random() * maxX),
      top: Math.max(margin, Math.random() * maxY),
    });
  };

  useEffect(() => {
    if (!dodging) return;
    const onMove = (e) => {
      if (!noBtnRef.current) return;
      const rect = noBtnRef.current.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dist = Math.hypot(e.clientX - cx, e.clientY - cy);
      if (dist < 100) dodge();
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, [dodging]);

  const handleYes = () => {
    setStage("door");
    setTimeout(() => setDoorsOpen(true), 400);
    setTimeout(() => setCakePhase("idle"), 1500);
  };

  // ---- optional: blow the candles out before cutting ----
  const blowCandles = () => {
    if (!candlesLit) return;
    setBlowingSmoke(true);
    setTimeout(() => setCandlesLit(false), 120);
    setTimeout(() => setBlowingSmoke(false), 1000);
  };

  const cutCake = () => {
    setCakePhase("cutting");
    setTimeout(() => setCakePhase("done"), 700);
    setTimeout(() => setShowMsg(true), 1600);
  };

  // ---- upload a new photo straight to the backend ----
  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";

    setUploadingId("uploading");

    const formData = new FormData();
    formData.append("image", file);
    formData.append("caption", "our memory together");

    try {
      const res = await fetch(`${API_BASE}/api/memories`, {
        method: "POST",
        body: formData,
      });
      const saved = await res.json();
      setMemories((prev) => [...prev, saved]);
    } catch (err) {
      console.error("Upload failed:", err);
    } finally {
      setUploadingId(null);
    }
  };

  // ---- save a caption edit to the backend ----
  const updateCaption = async (id, text) => {
    setMemories((prev) =>
      prev.map((m) => (m.id === id ? { ...m, caption: text } : m))
    );
    setOpenMemory((prev) => (prev && prev.id === id ? { ...prev, caption: text } : prev));
    try {
      await fetch(`${API_BASE}/api/memories/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ caption: text }),
      });
    } catch (err) {
      console.error("Caption save failed:", err);
    }
  };

  return (
    <div className="w-full min-h-screen relative overflow-hidden bg-[#fff6fa] font-[Poppins]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Dancing+Script:wght@600;700&family=Caveat:wght@600;700&family=Poppins:wght@400;500;600;700&display=swap');
        .font-script { font-family: 'Dancing Script', cursive; }
        .font-caveat { font-family: 'Caveat', cursive; }
        @keyframes wiggle {
          0%,100% { transform: rotate(-1.5deg) scale(1); }
          50% { transform: rotate(1.5deg) scale(1.04); }
        }
        .wiggle { animation: wiggle 2.2s ease-in-out infinite; display:inline-block; }
        .wiggle-delay { animation-delay: 0.3s; }
        @keyframes floatUp {
          0% { transform: translateY(0) rotate(0deg); opacity:0; }
          10% { opacity:0.6; }
          100% { transform: translateY(-110vh) rotate(360deg); opacity:0; }
        }
        .float-heart { position:absolute; bottom:-10%; animation: floatUp linear infinite; }
        @keyframes sparklePop {
          0% { opacity:0; transform: scale(0) rotate(0deg); }
          40% { opacity:1; transform: scale(1.2) rotate(90deg); }
          100% { opacity:0; transform: scale(0.6) rotate(180deg) translateY(-40px); }
        }
        .sparkle-pop { animation: sparklePop 1.8s ease forwards; }
        .door-panel { transition: transform 1.3s cubic-bezier(.7,0,.3,1); }
        @keyframes fadeInUp {
          from { opacity:0; transform: translateY(16px); }
          to { opacity:1; transform: translateY(0); }
        }
        .fade-in-up { animation: fadeInUp 0.5s ease forwards; }
        @keyframes cakePop {
          0% { opacity:0; transform: translateY(20px) scale(0.85); }
          100% { opacity:1; transform: translateY(0) scale(1); }
        }
        .cake-pop { animation: cakePop 0.6s cubic-bezier(.34,1.56,.64,1) forwards; }
        @keyframes flameFlicker {
          0%,100% { transform: scale(1) rotate(-2deg); }
          50% { transform: scale(1.15) rotate(2deg); }
        }
        .flame { animation: flameFlicker 0.6s ease-in-out infinite; transform-origin: bottom center; }
        @keyframes knifeSlide {
          0% { transform: translateY(-70px) rotate(-25deg); opacity: 0; }
          15% { opacity: 1; }
          55% { transform: translateY(50px) rotate(-8deg); opacity: 1; }
          100% { transform: translateY(90px) rotate(-8deg); opacity: 0; }
        }
        .knife-slide { animation: knifeSlide 0.7s ease-in forwards; }
        @keyframes smokePuff {
          0% { opacity: 0.8; transform: translateY(0) scale(0.6); }
          100% { opacity: 0; transform: translateY(-24px) scale(1.4); }
        }
        .smoke-puff { animation: smokePuff 0.9s ease-out forwards; }
        .cake-half { position:absolute; inset:0; transition: transform 0.6s cubic-bezier(.34,1.56,.64,1); }
        @keyframes modalIn {
          from { opacity:0; transform: scale(0.9); }
          to { opacity:1; transform: scale(1); }
        }
        .modal-in { animation: modalIn 0.25s ease forwards; }
        @keyframes titleLineIn {
          from { opacity:0; transform: translateY(14px) scale(0.94); }
          to { opacity:1; transform: translateY(0) scale(1); }
        }
        .title-line { animation: titleLineIn 0.6s cubic-bezier(.2,.8,.2,1) forwards; opacity:0; }
      `}</style>

      <input
        type="file"
        accept="image/*"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
      />

      {/* ---------------- SCREEN 1: ASK ---------------- */}
      {stage === "ask" && (
        <section
          className="min-h-screen flex flex-col items-center justify-center text-center px-5 py-10 relative"
          style={{
            background:
              "radial-gradient(circle at 30% 20%, #ffe0ef 0%, #ffb6d8 45%, #ff8fc4 100%)",
          }}
        >
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {Array.from({ length: 16 }).map((_, i) => (
              <span
                key={i}
                className="float-heart text-[#ff3e8e]"
                style={{
                  left: `${Math.random() * 100}%`,
                  fontSize: `${14 + Math.random() * 18}px`,
                  animationDuration: `${6 + Math.random() * 8}s`,
                  animationDelay: `${Math.random() * 8}s`,
                  opacity: 0.55,
                }}
              >
                <Heart fill="currentColor" size={18} />
              </span>
            ))}
          </div>

          <div className="font-script font-bold text-[#6b1846] leading-tight max-w-2xl mb-12 relative z-10">
            <span className="block text-4xl sm:text-6xl mb-2">
              <span className="wiggle">Areee</span>{" "}
              <span className="wiggle wiggle-delay">youuuu</span>
            </span>
            <span className="block text-4xl sm:text-6xl mb-2">
              <span className="wiggle">mahee's</span>{" "}
              <span className="wiggle wiggle-delay">Pyariiii</span>
            </span>
            <span className="block text-4xl sm:text-6xl">
              <span className="wiggle">waaaaliii</span>{" "}
              <span className="wiggle wiggle-delay">dosttttt</span> 💗
            </span>
          </div>

          <div className="flex gap-8 items-center justify-center relative z-10">
            <button
              onClick={handleYes}
              className="font-semibold text-lg px-9 py-4 rounded-full text-white shadow-lg hover:scale-105 transition-transform"
              style={{
                background: "linear-gradient(135deg, #ff3e8e, #c81e6b)",
                boxShadow: "0 8px 20px rgba(107,24,70,0.25)",
              }}
            >
              Haannn yaar 🥰
            </button>

            <button
              ref={noBtnRef}
              onMouseEnter={dodge}
              onTouchStart={(e) => {
                e.preventDefault();
                dodge();
              }}
              className="font-semibold text-lg px-9 py-4 rounded-full bg-white text-[#c81e6b] border-2 border-[#c81e6b] shadow-lg"
              style={
                dodging
                  ? { position: "fixed", left: noPos?.left, top: noPos?.top, transition: "left 0.18s ease, top 0.18s ease" }
                  : {}
              }
            >
              Nahiii 🙈
            </button>
          </div>
          <p className="mt-6 text-sm italic text-[#6b1846]/70 relative z-10">
            Sochlenaa phir hii clickk krnaa Nanguu
          </p>
        </section>
      )}

      {/* ---------------- SCREEN 2: DOOR + CAKE ---------------- */}
      {stage === "door" && (
        <section
          className="min-h-screen relative overflow-hidden flex items-center justify-center"
          style={{
            background: "linear-gradient(180deg, #4a0f30 0%, #6b1846 100%)",
            perspective: "1800px",
          }}
        >
          {/* ---- cake scene (shows after doors open, hides once message shows) ---- */}
          {cakePhase !== "hidden" && (
            <div
              className={`relative z-10 flex flex-col items-center transition-opacity duration-700 px-4 ${
                showMsg ? "opacity-0 pointer-events-none" : "opacity-100"
              }`}
            >
              <div
                className="cake-pop relative scale-[0.62] xs:scale-[0.72] sm:scale-[0.92] lg:scale-100"
                style={{ width: 380, height: 340 }}
              >
                {/* knife swipe */}
                {cakePhase === "cutting" && (
                  <div
                    className="knife-slide absolute z-30 text-6xl"
                    style={{ left: "50%", top: "-16px", transform: "translateX(-50%)" }}
                  >
                    🔪
                  </div>
                )}

                {/* left half of cake */}
                <div
                  className="cake-half"
                  style={{
                    clipPath: "inset(0 50% 0 0)",
                    transform: cakePhase === "done" ? "translateX(-32px) rotate(-4deg)" : "translateX(0)",
                  }}
                >
                  <CakeVisual candlesLit={candlesLit} showSmoke={blowingSmoke || cakePhase === "done"} />
                </div>
                {/* right half of cake */}
                <div
                  className="cake-half"
                  style={{
                    clipPath: "inset(0 0 0 50%)",
                    transform: cakePhase === "done" ? "translateX(32px) rotate(4deg)" : "translateX(0)",
                  }}
                >
                  <CakeVisual candlesLit={candlesLit} showSmoke={blowingSmoke || cakePhase === "done"} />
                </div>
              </div>

              {cakePhase === "idle" && (
                <div className="mt-6 flex flex-col sm:flex-row items-center gap-3">
                  {candlesLit && (
                    <button
                      onClick={blowCandles}
                      className="px-6 py-3 rounded-full font-semibold text-[#ffd6e8] border-2 border-[#ffd6e8]/70 hover:bg-[#ffd6e8]/10 transition-colors"
                    >
                      phook maaro 💨 (blow the candles)
                    </button>
                  )}
                  <button
                    onClick={cutCake}
                    className="px-7 py-3 rounded-full font-semibold text-white shadow-lg hover:scale-105 transition-transform"
                    style={{ background: "linear-gradient(135deg, #ff3e8e, #c81e6b)" }}
                  >
                    cut the cake 🔪
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ---- birthday message (after cake is cut) ---- */}
          <div
            className={`absolute text-center px-6 w-full max-w-md transition-opacity duration-1000 z-10 ${
              showMsg ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
            style={{ transitionDelay: showMsg ? "0.3s" : "0s" }}
          >
            <div className="flex flex-col items-center gap-1 sm:gap-2">
              <span
                className="title-line font-caveat font-bold uppercase"
                style={{
                  fontSize: "clamp(1.1rem, 5.5vw, 1.8rem)",
                  color: "#ffd6e8",
                  letterSpacing: "0.25em",
                  animationDelay: "0s",
                }}
              >
                happiestttt
              </span>
              <span
                className="title-line font-script font-bold"
                style={{
                  fontSize: "clamp(2.4rem, 13vw, 4.6rem)",
                  lineHeight: 1.05,
                  maxWidth: "100%",
                  wordBreak: "break-word",
                  overflowWrap: "break-word",
                  background: "linear-gradient(180deg, #fff 10%, #ffe8b8 55%, #ffc94a 100%)",
                  WebkitBackgroundClip: "text",
                  backgroundClip: "text",
                  color: "transparent",
                  textShadow: "0 0 30px rgba(255,201,74,0.55)",
                  animationDelay: "0.25s",
                }}
              >
                birthdaayyyy
              </span>
              <span
                className="title-line font-caveat font-bold"
                style={{
                  fontSize: "clamp(1.8rem, 9vw, 3rem)",
                  color: "#ffffff",
                  textShadow: "0 0 20px rgba(255,201,74,0.5)",
                  animationDelay: "0.5s",
                }}
              >
                khushiiiiii ✨
              </span>
            </div>
            <p className="title-line mt-5 text-[#ffd6e8] tracking-wide text-sm sm:text-base" style={{ animationDelay: "0.75s" }}>
              ✨ made this just for you, with all my love ✨
            </p>
            <button
              onClick={() => setStage("memories")}
              className="title-line mt-8 px-8 py-3 rounded-full border-2 border-[#ffc94a] text-[#ffc94a] font-semibold hover:bg-[#ffc94a] hover:text-[#6b1846] transition-colors"
              style={{ animationDelay: "1s" }}
            >
              open our memories →
            </button>
          </div>

          {(doorsOpen && (cakePhase === "done" || showMsg)) &&
            Array.from({ length: 16 }).map((_, i) => (
              <div
                key={i}
                className="absolute text-[#ffc94a] sparkle-pop"
                style={{
                  left: `${10 + Math.random() * 80}%`,
                  top: `${10 + Math.random() * 80}%`,
                  animationDelay: `${Math.random() * 0.6}s`,
                }}
              >
                <Sparkles size={20} />
              </div>
            ))}

          <div className="absolute inset-0 flex z-20 pointer-events-none">
            <div
              className="door-panel w-1/2 h-full relative border-[6px] border-[#ffc94a]"
              style={{
                background:
                  "linear-gradient(135deg, #ff3e8e 0%, #c81e6b 55%, #a0134f 100%)",
                transformOrigin: "left center",
                transform: doorsOpen ? "rotateY(-112deg)" : "rotateY(0deg)",
                boxShadow: "inset 0 0 60px rgba(0,0,0,0.25)",
              }}
            >
              <div className="absolute inset-[18px] border-2 border-white/35 rounded" />
              <div className="absolute top-1/2 right-6 w-4 h-4 rounded-full bg-[#ffc94a] shadow-[0_0_10px_rgba(255,201,74,0.9)]" />
            </div>
            <div
              className="door-panel w-1/2 h-full relative border-[6px] border-[#ffc94a]"
              style={{
                background:
                  "linear-gradient(135deg, #ff3e8e 0%, #c81e6b 55%, #a0134f 100%)",
                transformOrigin: "right center",
                transform: doorsOpen ? "rotateY(112deg)" : "rotateY(0deg)",
                boxShadow: "inset 0 0 60px rgba(0,0,0,0.25)",
              }}
            >
              <div className="absolute inset-[18px] border-2 border-white/35 rounded" />
              <div className="absolute top-1/2 left-6 w-4 h-4 rounded-full bg-[#ffc94a] shadow-[0_0_10px_rgba(255,201,74,0.9)]" />
            </div>
          </div>
        </section>
      )}

      {/* ---------------- SCREEN 3: MEMORIES ---------------- */}
      {stage === "memories" && (
        <section className="min-h-screen flex flex-col px-5 py-16 bg-[#fff6fa]">
          <h2 className="font-script font-bold text-[#c81e6b] text-center text-4xl sm:text-5xl mb-2">
            our little world 💌
          </h2>
          <p className="text-center text-[#6b1846]/70 mb-10 text-sm">
            every memory with you is my favourite one — tap a photo to open it
          </p>

          {loading ? (
            <div className="flex justify-center py-10 text-[#c81e6b]">
              <Loader2 className="animate-spin" size={28} />
            </div>
          ) : (
            <div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 w-full">
              {memories.map((m, idx) => (
                <button
                  key={m.id}
                  onClick={() => setOpenMemory(m)}
                  className="fade-in-up text-left bg-white rounded-lg p-4 pb-5 shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-300"
                  style={{ transform: `rotate(${idx % 2 === 0 ? -2 : 2}deg)` }}
                >
                  <div className="w-full aspect-square rounded-md overflow-hidden bg-[#ffeaf4]">
                    <img
                      src={m.image}
                      alt="memory"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="font-caveat text-xl font-bold text-[#6b1846] text-center w-full mt-3 truncate">
                    {m.caption}
                  </p>
                </button>
              ))}

              {/* add new memory tile */}
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingId === "uploading"}
                className="border-2 border-dashed border-[#c81e6b] rounded-lg flex flex-col items-center justify-center gap-2 aspect-square text-[#c81e6b] hover:bg-[#ffd6e8]/40 transition-colors"
              >
                {uploadingId === "uploading" ? (
                  <Loader2 className="animate-spin" size={30} />
                ) : (
                  <>
                    <Plus size={30} />
                    <Camera size={22} />
                    <span className="text-sm font-medium">add a memory</span>
                  </>
                )}
              </button>
            </div>
          )}

          <p className="font-script text-center text-2xl text-[#c81e6b] mt-16">
            happy birthday merii pyariii dosttt, I love you so much 💗
          </p>
        </section>
      )}

      {/* ---------------- LIGHTBOX MODAL ---------------- */}
      {openMemory && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-5"
          onClick={() => setOpenMemory(null)}
        >
          <div
            className="modal-in bg-white rounded-xl p-5 pb-6 max-w-md w-full shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setOpenMemory(null)}
              className="absolute -top-3 -right-3 bg-white rounded-full shadow p-1.5 text-[#c81e6b] hover:bg-[#ffd6e8]"
            >
              <X size={18} />
            </button>
            <div className="w-full aspect-square rounded-lg overflow-hidden bg-[#ffeaf4]">
              <img
                src={openMemory.image}
                alt="memory"
                className="w-full h-full object-cover"
              />
            </div>
            {/* wraps onto multiple lines instead of running off the card as one long row */}
            <textarea
              value={openMemory.caption}
              onChange={(e) => updateCaption(openMemory.id, e.target.value)}
              rows={2}
              className="font-caveat text-2xl font-bold leading-tight text-[#6b1846] text-center w-full mt-4 bg-transparent outline-none resize-none overflow-y-auto max-h-32"
              style={{ wordBreak: "break-word", overflowWrap: "break-word", whiteSpace: "pre-wrap" }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

// ---- drippy edge, a row of little rounded drips hanging off a tier (used for both dark ganache and white cream) ----
function Drip({ color, count = 9 }) {
  return (
    <div style={{ position: "absolute", top: -6, left: 0, width: "100%", height: 30, pointerEvents: "none" }}>
      {Array.from({ length: count }).map((_, i) => {
        const h = 14 + ((i * 37) % 18); // pseudo-random-ish heights, deterministic
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${(i / (count - 1)) * 100}%`,
              transform: "translateX(-50%)",
              width: 18,
              height: h,
              background: color,
              borderRadius: "0 0 50% 50%",
              boxShadow: "inset -2px -2px 3px rgba(0,0,0,0.12)",
            }}
          />
        );
      })}
    </div>
  );
}

// ---- a single lit (or blown-out) candle with its own flame/smoke ----
function Candle({ lit, showSmoke, height = 30 }) {
  return (
    <div className="relative flex flex-col items-center" style={{ height: height + 20 }}>
      {lit && (
        <div className="flame text-xl" style={{ filter: "drop-shadow(0 0 6px rgba(255,170,40,0.85))" }}>
          🔥
        </div>
      )}
      {!lit && showSmoke && (
        <div className="smoke-puff absolute text-lg" style={{ top: -2 }}>
          💨
        </div>
      )}
      <div
        style={{
          width: 6,
          height,
          background: "linear-gradient(180deg, #fff3d6, #ffd98a)",
          borderRadius: 3,
          boxShadow: "inset -2px 0 2px rgba(0,0,0,0.15)",
        }}
      />
    </div>
  );
}

// ---- White Forest cake: chocolate sponge tiers, thick whipped-cream frosting & drip, cherries, choc curls, 3 candles ----
function CakeVisual({ candlesLit, showSmoke }) {
  const darkChoc = "linear-gradient(180deg, #6b4128 0%, #4a2a17 55%, #3a2010 100%)";
  const midChoc = "linear-gradient(180deg, #7a4a2c 0%, #5a3218 100%)";
  const cream = "linear-gradient(180deg, #fffdf8 0%, #fff3e2 100%)";
  const creamDrip = "#fff6ea";

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-end">
      {/* three candles sitting in the whipped-cream crown */}
      <div className="relative z-20 flex items-end gap-5 mb-1">
        <Candle lit={candlesLit} showSmoke={showSmoke} height={24} />
        <Candle lit={candlesLit} showSmoke={showSmoke} height={32} />
        <Candle lit={candlesLit} showSmoke={showSmoke} height={24} />
      </div>

      {/* whipped-cream crown on top of the top tier */}
      <div
        className="relative z-10"
        style={{
          width: 150,
          height: 34,
          marginBottom: -14,
          background: cream,
          borderRadius: "50% 50% 20% 20% / 70% 70% 30% 30%",
          border: "2px solid #f3e3c8",
          boxShadow: "0 2px 4px rgba(0,0,0,0.08)",
        }}
      >
        {/* little cream dollops for texture */}
        {[18, 55, 92, 128].map((left, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              top: -6,
              left,
              width: 16,
              height: 16,
              borderRadius: "50%",
              background: cream,
              border: "2px solid #f3e3c8",
            }}
          />
        ))}
        <div style={{ position: "absolute", top: -4, left: 30, fontSize: 14, transform: "rotate(-10deg)" }}>🍒</div>
        <div style={{ position: "absolute", top: -2, right: 24, fontSize: 12, transform: "rotate(12deg)" }}>🍫</div>
      </div>

      {/* top tier: chocolate sponge, thick white cream drip, choc chips */}
      <div
        style={{
          width: 190,
          height: 66,
          background: midChoc,
          borderRadius: "6px 6px 3px 3px",
          border: "3px solid #2f1a0d",
          position: "relative",
          boxShadow: "inset 0 -8px 10px rgba(0,0,0,0.25)",
        }}
      >
        <Drip color={creamDrip} count={9} />
        {[...Array(7)].map((_, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              bottom: 8 + ((i * 13) % 20),
              left: 10 + i * 24,
              width: 5,
              height: 5,
              borderRadius: "50%",
              background: "#2a1608",
              opacity: 0.85,
            }}
          />
        ))}
        <div style={{ position: "absolute", bottom: 4, left: 20, fontSize: 15, transform: "rotate(-12deg)" }}>🍫</div>
        <div style={{ position: "absolute", bottom: 2, right: 26, fontSize: 13, transform: "rotate(15deg)" }}>🍒</div>
      </div>

      {/* cream border between tiers */}
      <div
        style={{
          width: 264,
          height: 14,
          background: cream,
          border: "2px solid #f3e3c8",
          borderRadius: 4,
          marginTop: -1,
          boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
        }}
      />

      {/* bottom tier: bigger chocolate sponge, thick cream drip, cherries + choc curls */}
      <div
        style={{
          width: 284,
          height: 104,
          background: darkChoc,
          borderRadius: "5px 5px 8px 8px",
          border: "3px solid #2f1a0d",
          marginTop: -2,
          position: "relative",
          boxShadow: "inset 0 -12px 16px rgba(0,0,0,0.3)",
        }}
      >
        <Drip color={creamDrip} count={13} />
        {[...Array(11)].map((_, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              bottom: 12 + ((i * 17) % 40),
              left: 8 + i * 25,
              width: 6,
              height: 6,
              borderRadius: "50%",
              background: "#241206",
              opacity: 0.8,
            }}
          />
        ))}
        <div style={{ position: "absolute", bottom: 8, left: "20%", fontSize: 18 }}>🍒</div>
        <div style={{ position: "absolute", bottom: 6, left: "48%", fontSize: 16, transform: "rotate(-10deg)" }}>🍫</div>
        <div style={{ position: "absolute", bottom: 10, left: "72%", fontSize: 18 }}>🍒</div>
      </div>

      {/* plate */}
      <div
        style={{
          width: 320,
          height: 18,
          background: "#fff",
          borderRadius: "50%",
          boxShadow: "0 8px 18px rgba(58,32,16,0.45)",
          marginTop: -2,
        }}
      />
    </div>
  );
}