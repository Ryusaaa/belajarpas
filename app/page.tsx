import Link from "next/link";
import CtaLink from "@/components/CtaLink";
import PageTracker from "@/components/PageTracker";
import {
  BookOpenIcon,
  ClipboardCheckIcon,
  ClockIcon,
  CompassIcon,
  EyeIcon,
  GraduationCapIcon,
  HeadphonesIcon,
  LightbulbIcon,
  PenToolIcon,
} from "@/components/Icons";
import { questions, type Style } from "@/lib/quiz";

const KEYS = ["A", "B", "C", "D"];

const problems = [
  {
    icon: BookOpenIcon,
    text: "Sudah belajar berjam-jam tapi materi tidak nempel saat ujian.",
  },
  {
    icon: CompassIcon,
    text: "Cara belajar teman terlihat berhasil, tapi tidak cocok untukmu.",
  },
  {
    icon: LightbulbIcon,
    text: "Bingung harus mulai dari mana saat mau memperbaiki cara belajar.",
  },
];

const steps = [
  {
    icon: ClipboardCheckIcon,
    t: "Jawab 8 situasi belajar",
    d: "Pilih kebiasaan yang paling mirip denganmu. Tidak ada jawaban benar atau salah.",
  },
  {
    icon: GraduationCapIcon,
    t: "Buat kartu profilmu",
    d: "Isi nama dan email singkat untuk menyiapkan kartu hasil belajar atas namamu.",
  },
  {
    icon: LightbulbIcon,
    t: "Ikuti rencana mingguan",
    d: "Dapatkan skor tiap gaya belajar beserta 3 tips praktik yang bisa dicoba malam ini.",
  },
];

const benefits = [
  {
    icon: CompassIcon,
    t: "Peta gaya belajarmu",
    d: "Visual, auditori, atau kinestetik — lengkap dengan perbandingan skor masing-masing.",
  },
  {
    icon: LightbulbIcon,
    t: "Checklist aksi belajar",
    d: "Tiga strategi singkat yang bisa langsung dicentang dan dipraktikkan minggu ini.",
  },
  {
    icon: ClockIcon,
    t: "Fokus tanpa distraksi",
    d: "Tanpa login. Bisa dikerjakan cepat lewat sentuhan atau pintasan keyboard.",
  },
];

const sample: { s: string; style: Style; v: number }[] = [
  { s: "Visual", style: "visual", v: 5 },
  { s: "Auditori", style: "auditori", v: 2 },
  { s: "Kinestetik", style: "kinestetik", v: 1 },
];

export default function Home() {
  const q = questions[0];
  const total = questions.length;

  return (
    <>
      <PageTracker event="ViewContent" />
      <header className="wrap top">
        <Link href="/" className="mark">
          <span className="mark-badge">
            <GraduationCapIcon size={18} />
          </span>
          <span>
            BelajarPas<i>.</i>
          </span>
        </Link>
        <nav className="top-nav" aria-label="Navigasi utama">
          <a href="#alur" className="top-link hide-sm">
            Alur Tes
          </a>
          <a href="#hasil" className="top-link hide-sm">
            Contoh Hasil
          </a>
          <CtaLink where="nav" className="top-cta">
            Mulai asesmen →
          </CtaLink>
        </nav>
      </header>

      <main className="wrap">
        <section className="hero">
          <div>
            <div className="edu-badges">
              <span className="edu-chip">
                <GraduationCapIcon size={14} />
                Asesmen Gaya Belajar
              </span>
              <span className="edu-meta mono">
                <ClockIcon size={14} /> {total} SOAL · ±2 MENIT
              </span>
            </div>
            <h1>Temukan cara belajar yang pas untukmu.</h1>
            <p className="lead">
              Jawab {total} pertanyaan singkat tentang kebiasaan belajarmu dan dapatkan kartu profil belajar beserta
              tips yang bisa langsung dicoba malam ini.
            </p>
            <div className="cta-row">
              <CtaLink where="hero">
                Mulai asesmen <span className="arrow">→</span>
              </CtaLink>
              <span className="note">Gratis · tanpa login</span>
            </div>

            <div className="style-strip" aria-label="Tiga gaya belajar">
              <span className="style-pill">
                <EyeIcon size={15} /> Visual
              </span>
              <span className="style-pill">
                <HeadphonesIcon size={15} /> Auditori
              </span>
              <span className="style-pill">
                <PenToolIcon size={15} /> Kinestetik
              </span>
            </div>
          </div>

          <div className="sheet">
            <div className="sheet-head">
              <span className="sheet-title">
                <BookOpenIcon size={16} />
                Lembar Asesmen #01
              </span>
              <span className="mono">01 / {String(total).padStart(2, "0")}</span>
            </div>
            <div className="sheet-dots" aria-hidden>
              {questions.map((_, i) => (
                <span key={i} className={i === 0 ? "dot now" : "dot"} />
              ))}
            </div>
            <p className="sheet-q">{q.text}</p>
            <div className="opts">
              {q.options.map((o, i) => (
                <CtaLink key={o.style} where="preview" href={`/kuis?a1=${o.style}`} className="opt">
                  <span className="key">{KEYS[i]}</span>
                  <span>{o.label}</span>
                </CtaLink>
              ))}
            </div>
            <p className="sheet-note">Klik satu opsi untuk langsung masuk ke soal berikutnya.</p>
          </div>
        </section>

        <section className="section section-grid">
          <div>
            <span className="label mono">01 — DIAGNOSIS BELAJAR</span>
            <h2>Pernah merasa begini saat belajar?</h2>
          </div>
          <ul className="ruled">
            {problems.map((p, i) => {
              const Icon = p.icon;
              return (
                <li key={p.text}>
                  <span className="rule-icon">
                    <Icon size={18} />
                  </span>
                  <div className="rule-body">
                    <span className="mono">KENDALA {String(i + 1).padStart(2, "0")}</span>
                    <p>{p.text}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <section id="alur" className="section">
          <div className="section-head">
            <span className="label mono">02 — ALUR ASESMEN</span>
            <h2>Tiga langkah terarah, sekitar dua menit.</h2>
          </div>
          <ol className="steps">
            {steps.map((s, i) => {
              const Icon = s.icon;
              return (
                <li key={s.t}>
                  <div className="step-top">
                    <span className="step-icon">
                      <Icon size={18} />
                    </span>
                    <span className="mono">LANGKAH 0{i + 1}</span>
                  </div>
                  <h3>{s.t}</h3>
                  <p>{s.d}</p>
                </li>
              );
            })}
          </ol>
        </section>

        <section id="hasil" className="section section-grid">
          <div>
            <span className="label mono">03 — OUTPUT BELAJAR</span>
            <h2>Kartu hasil yang jelas dan siap dipakai.</h2>
            <dl className="benefits">
              {benefits.map((b) => {
                const Icon = b.icon;
                return (
                  <div key={b.t} className="benefit-item">
                    <span className="benefit-icon">
                      <Icon size={18} />
                    </span>
                    <div>
                      <dt>{b.t}</dt>
                      <dd>{b.d}</dd>
                    </div>
                  </div>
                );
              })}
            </dl>
          </div>
          <figure className="sample">
            <div className="sample-top">
              <figcaption className="mono">KARTU PROFIL BELAJAR · CONTOH</figcaption>
              <span className="sample-badge">
                <EyeIcon size={16} /> Dominan
              </span>
            </div>
            <p className="sample-type">Visual</p>
            <div className="scores">
              {sample.map((r, i) => (
                <div key={r.s} className={`score${i === 0 ? " top" : ""}`}>
                  <span>{r.s}</span>
                  <div className="track">
                    <div className="fill" style={{ width: `${(r.v / total) * 100}%` }} />
                  </div>
                  <span className="mono">
                    {r.v}/{total}
                  </span>
                </div>
              ))}
            </div>
            <div className="sample-tip">
              <LightbulbIcon size={16} />
              <span>Ubah catatan jadi mind map atau diagram berwarna.</span>
            </div>
          </figure>
        </section>

        <section className="closing">
          <div className="closing-box">
            <div>
              <span className="label mono">SIAP MULAI?</span>
              <h2>Kenali gaya belajarmu dalam 2 menit.</h2>
            </div>
            <CtaLink where="footer">
              Mulai asesmen <span className="arrow">→</span>
            </CtaLink>
          </div>
        </section>
      </main>

      <footer className="wrap foot">
        <span>BelajarPas adalah produk fiktif untuk tugas seleksi.</span>
        <span>Data yang diisi tidak disimpan.</span>
      </footer>
    </>
  );
}
