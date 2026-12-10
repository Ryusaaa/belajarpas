"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { computeResult, questions, styleInfo, type Style } from "@/lib/quiz";
import { emailSuggestion, validate } from "@/lib/form";
import { STYLES, TOTAL, restoreProgress, type Step } from "@/lib/progress";
import { track } from "@/lib/track";
import {
  BookOpenIcon,
  GraduationCapIcon,
  LightbulbIcon,
  RotateCcwIcon,
  ShareIcon,
  StyleIcon,
} from "@/components/Icons";

type Errors = { name?: string; email?: string };

const STORE = "belajarpas_progress";
const KEYS = ["A", "B", "C", "D"];
const ADVANCE_MS = 260;

const pad = (n: number) => String(n).padStart(2, "0");

export default function Quiz() {
  const [ready, setReady] = useState(false);
  const [step, setStep] = useState<Step>("quiz");
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Style[]>([]);
  const [picked, setPicked] = useState<Style | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<Errors>({});

  const [done, setDone] = useState<Set<number>>(new Set());
  const [shareMsg, setShareMsg] = useState("");

  const restored = useRef(false);
  const started = useRef(false);
  const completed = useRef(false);
  const interacted = useRef(false);
  const timer = useRef<number | undefined>(undefined);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  // Restore progress (survives refresh) and accept a pre-answered first question from the landing page.
  // Guarded so React Strict Mode's double effect run in dev doesn't wipe the restored state.
  useEffect(() => {
    if (restored.current) return;
    restored.current = true;

    let saved: string | null = null;
    try {
      saved = sessionStorage.getItem(STORE);
    } catch {}
    const p = restoreProgress(saved, window.location.search);

    const url = new URL(window.location.href);
    if (url.searchParams.has("a1")) {
      url.searchParams.delete("a1");
      window.history.replaceState(window.history.state, "", url.pathname + url.search);
    }

    if (p.answers.length > 0) started.current = true;
    if (p.fromLink) track("StartQuiz");
    if (p.answers.length === TOTAL) completed.current = true;

    setAnswers(p.answers);
    setIndex(p.index);
    setStep(p.step);
    setReady(true);
  }, []);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    if (!ready) return;
    try {
      if (step === "result" || answers.length === 0) sessionStorage.removeItem(STORE);
      else sessionStorage.setItem(STORE, JSON.stringify({ answers, index, step }));
    } catch {}
  }, [ready, answers, index, step]);

  // Move focus to the new question so keyboard / screen-reader users stay oriented.
  useEffect(() => {
    if (!interacted.current) return;
    if (step === "quiz") headingRef.current?.focus();
    if (step === "form") nameRef.current?.focus();
    if (step === "result") {
      headingRef.current?.focus();
      window.scrollTo({ top: 0 });
    }
  }, [index, step]);

  const q = questions[index];
  const current = answers[index];

  function choose(style: Style) {
    if (picked) return;
    interacted.current = true;
    if (!started.current) {
      started.current = true;
      track("StartQuiz");
    }
    const next = [...answers];
    next[index] = style;
    setAnswers(next);
    setPicked(style);
    timer.current = window.setTimeout(() => {
      setPicked(null);
      if (index + 1 < TOTAL) {
        setIndex(index + 1);
      } else {
        setStep("form");
        if (!completed.current) {
          completed.current = true;
          track("CompleteQuiz");
        }
      }
    }, ADVANCE_MS);
  }

  function goTo(i: number) {
    if (picked || i < 0 || i >= TOTAL || i > answers.length) return;
    interacted.current = true;
    setIndex(i);
  }

  function back() {
    interacted.current = true;
    if (step === "form") {
      setStep("quiz");
      setIndex(TOTAL - 1);
    } else goTo(index - 1);
  }

  function forward() {
    if (!current || picked) return;
    interacted.current = true;
    if (index + 1 < TOTAL) setIndex(index + 1);
    else setStep("form");
  }

  // Keyboard: A–C / 1–3 to answer, ← → to move.
  useEffect(() => {
    if (!ready || step !== "quiz") return;
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      const t = e.target;
      if (t instanceof Element && t.closest("input, textarea, select")) return;
      const k = e.key.toLowerCase();
      let n = ["1", "2", "3", "4"].indexOf(k);
      if (n < 0) n = ["a", "b", "c", "d"].indexOf(k);
      if (n >= 0 && n < q.options.length) {
        e.preventDefault();
        choose(q.options[n].style);
      } else if (k === "arrowleft") {
        e.preventDefault();
        back();
      } else if (k === "arrowright") {
        e.preventDefault();
        forward();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function onField(field: "name" | "email", value: string) {
    if (field === "name") setName(value);
    else setEmail(value);
    if (errors[field]) setErrors((p) => ({ ...p, [field]: validate(field, value) }));
  }

  function onBlur(field: "name" | "email", value: string) {
    if (!value) return;
    setErrors((p) => ({ ...p, [field]: validate(field, value) }));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const errs: Errors = { name: validate("name", name), email: validate("email", email) };
    setErrors(errs);
    if (errs.name) return nameRef.current?.focus();
    if (errs.email) return emailRef.current?.focus();
    const r = computeResult(answers);
    track("Lead", { content_name: "hasil_kuis", result_style: r.primary });
    interacted.current = true;
    setStep("result");
  }

  function restart() {
    window.clearTimeout(timer.current);
    interacted.current = true;
    started.current = false;
    completed.current = false;
    setPicked(null);
    setAnswers([]);
    setIndex(0);
    setDone(new Set());
    setShareMsg("");
    setStep("quiz");
  }

  async function share(text: string) {
    try {
      if (navigator.share) {
        await navigator.share({ text, url: window.location.origin });
        return;
      }
      await navigator.clipboard.writeText(`${text} ${window.location.origin}`);
      setShareMsg("Tersalin ke clipboard");
    } catch (err) {
      if ((err as Error)?.name !== "AbortError") setShareMsg("Gagal menyalin");
    }
    window.setTimeout(() => setShareMsg(""), 2200);
  }

  if (!ready) return <div className="placeholder" aria-busy="true" />;

  /* ───────── Result ───────── */
  if (step === "result") {
    const r = computeResult(answers);
    const info = styleInfo[r.primary];
    const second = r.secondary ? styleInfo[r.secondary] : null;
    const order = [...STYLES].sort((a, b) => r.score[b] - r.score[a]);
    const shareText = `Gaya belajarku ${info.title} (${r.score[r.primary]}/${TOTAL}). Cek punyamu di BelajarPas:`;

    return (
      <section className="fade" aria-live="polite">
        <header className="res-card">
          <div className="res-banner">
            <span className="res-icon">
              <StyleIcon style={r.primary} size={26} />
            </span>
            <span className="mono muted">HASIL · {name.trim().toUpperCase()}</span>
          </div>
          <h1 className="res-type" ref={headingRef} tabIndex={-1}>
            {info.title}
          </h1>
          <p className="res-sum">{info.summary}</p>
          {second && (
            <p className="res-second">
              Kamu juga cukup kuat di gaya <strong>{second.title}</strong>.
            </p>
          )}
        </header>

        <div className="res-block">
          <div className="res-block-head">
            <h2>Skor tiap gaya</h2>
          </div>
          <div className="scores">
            {order.map((s) => (
              <div key={s} className={`score${s === r.primary ? " top" : ""}`}>
                <span className="score-label">
                  <StyleIcon style={s} size={16} />
                  {styleInfo[s].title}
                </span>
                <div className="track">
                  <div className="fill" style={{ width: `${(r.score[s] / TOTAL) * 100}%` }} />
                </div>
                <span className="mono">
                  {r.score[s]}/{TOTAL}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="res-block">
          <div className="res-block-head">
            <h2 className="res-title-icon">
              <LightbulbIcon size={18} />
              Coba minggu ini
            </h2>
            <span className="mono muted" aria-live="polite">
              {done.size}/{info.tips.length} dicoba
            </span>
          </div>
          <ul className="tips">
            {info.tips.map((t, i) => (
              <li key={t}>
                <label className="tip">
                  <input
                    type="checkbox"
                    checked={done.has(i)}
                    onChange={() =>
                      setDone((p) => {
                        const n = new Set(p);
                        if (n.has(i)) n.delete(i);
                        else n.add(i);
                        return n;
                      })
                    }
                  />
                  <span>{t}</span>
                </label>
              </li>
            ))}
          </ul>
        </div>

        <div className="actions">
          <button className="btn" onClick={() => share(shareText)}>
            <ShareIcon size={17} />
            {shareMsg || "Bagikan hasil"}
          </button>
          <button className="btn ghost" onClick={restart}>
            <RotateCcwIcon size={17} />
            Ulangi kuis
          </button>
          <Link className="btn text" href="/">
            Beranda
          </Link>
        </div>
        <p className="disclaimer">Hasil bersifat gambaran umum, bukan penilaian psikologis.</p>
      </section>
    );
  }

  /* ───────── Form ───────── */
  if (step === "form") {
    const suggestion = emailSuggestion(email);
    return (
      <section>
        <div className="qbar">
          <span className="qbar-tag">
            <GraduationCapIcon size={15} /> Langkah terakhir
          </span>
          <span className="mono">
            {pad(TOTAL)} / {pad(TOTAL)}
          </span>
        </div>
        <div className="segs" aria-hidden>
          {questions.map((_, i) => (
            <span key={i} className="seg done" />
          ))}
        </div>

        <div className="qcard fade">
          <h1 className="q">Semua terjawab. Hasilmu sudah siap.</h1>
          <p className="sub">Isi nama dan email untuk melihatnya.</p>

          <form onSubmit={submit} noValidate>
            <div className="field">
              <label htmlFor="name">Nama</label>
              <input
                ref={nameRef}
                id="name"
                value={name}
                onChange={(e) => onField("name", e.target.value)}
                onBlur={(e) => onBlur("name", e.target.value)}
                autoComplete="given-name"
                enterKeyHint="next"
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? "name-err" : undefined}
              />
              {errors.name && (
                <p id="name-err" className="err">
                  {errors.name}
                </p>
              )}
            </div>

            <div className="field">
              <label htmlFor="email">Email</label>
              <input
                ref={emailRef}
                id="email"
                type="email"
                inputMode="email"
                value={email}
                onChange={(e) => onField("email", e.target.value)}
                onBlur={(e) => onBlur("email", e.target.value)}
                autoComplete="email"
                autoCapitalize="off"
                spellCheck={false}
                enterKeyHint="done"
                placeholder="nama@gmail.com"
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? "email-err" : undefined}
              />
              {errors.email && (
                <p id="email-err" className="err">
                  {errors.email}
                </p>
              )}
              {suggestion && (
                <p className="suggest">
                  Maksudnya{" "}
                  <button type="button" onClick={() => onField("email", suggestion)}>
                    {suggestion}
                  </button>
                  ?
                </p>
              )}
            </div>

            <p className="privacy">Data hanya dipakai untuk menampilkan hasil dan tidak disimpan.</p>

            <div className="qnav">
              <button type="button" className="btn text" onClick={back}>
                <span className="arrow back">←</span> Ubah jawaban
              </button>
              <button type="submit" className="btn">
                Lihat hasil <span className="arrow">→</span>
              </button>
            </div>
          </form>
        </div>
      </section>
    );
  }

  /* ───────── Question ───────── */
  return (
    <section>
      <div className="qbar">
        <span className="qbar-tag">
          <BookOpenIcon size={15} />
          {current ? "Sudah dijawab" : "Pilih satu jawaban"}
        </span>
        <span className="mono" aria-live="polite">
          <span className="sr-only">Pertanyaan </span>
          {pad(index + 1)} / {pad(TOTAL)}
        </span>
      </div>

      <nav className="segs" aria-label="Navigasi pertanyaan">
        {questions.map((_, i) => (
          <button
            key={i}
            type="button"
            className={`seg${i < answers.length ? " done" : ""}${i === index ? " now" : ""}`}
            disabled={i > answers.length || i === index}
            aria-label={`Pertanyaan ${i + 1}${answers[i] ? ", sudah dijawab" : ""}`}
            aria-current={i === index ? "step" : undefined}
            onClick={() => goTo(i)}
          />
        ))}
      </nav>

      <div key={index} className="qcard fade">
        <h1 className="q" ref={headingRef} tabIndex={-1}>
          {q.text}
        </h1>
        <div className="opts" role="group" aria-label="Pilihan jawaban">
          {q.options.map((o, i) => {
            const sel = current === o.style;
            return (
              <button
                key={o.label}
                type="button"
                aria-pressed={sel}
                className={`opt${sel ? " sel" : ""}${picked === o.style ? " pick" : ""}`}
                onClick={() => choose(o.style)}
              >
                <span className="key" aria-hidden>
                  {KEYS[i]}
                </span>
                <span>{o.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="qnav">
        {index > 0 ? (
          <button type="button" className="btn text" onClick={back}>
            <span className="arrow back">←</span> Sebelumnya
          </button>
        ) : (
          <span />
        )}
        {current && !picked && (
          <button type="button" className="btn ghost" onClick={forward}>
            {index + 1 < TOTAL ? "Berikutnya" : "Selesai"} <span className="arrow">→</span>
          </button>
        )}
      </div>

      <p className="hint">
        Tekan <kbd>A</kbd> <kbd>B</kbd> <kbd>C</kbd> untuk menjawab · <kbd>←</kbd> <kbd>→</kbd> untuk pindah soal
      </p>
    </section>
  );
}
