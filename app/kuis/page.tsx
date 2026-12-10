import Link from "next/link";
import PageTracker from "@/components/PageTracker";
import Quiz from "@/components/Quiz";
import { ClipboardCheckIcon, GraduationCapIcon } from "@/components/Icons";

export const metadata = { title: "Asesmen — BelajarPas" };

export default function KuisPage() {
  return (
    <main className="qpage">
      <PageTracker />
      <header className="top qtop">
        <Link href="/" className="mark">
          <span className="mark-badge">
            <GraduationCapIcon size={18} />
          </span>
          <span>
            BelajarPas<i>.</i>
          </span>
        </Link>
        <span className="qmode mono hide-sm">
          <ClipboardCheckIcon size={14} />
          ASESMEN GAYA BELAJAR
        </span>
        <Link href="/" className="top-link">
          Keluar
        </Link>
      </header>
      <Quiz />
    </main>
  );
}
