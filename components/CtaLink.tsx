"use client";
import Link from "next/link";
import { track } from "@/lib/track";

type Props = {
  children: React.ReactNode;
  where: string;
  href?: string;
  className?: string;
};

export default function CtaLink({ children, where, href = "/kuis", className = "btn" }: Props) {
  return (
    <Link href={href} className={className} onClick={() => track("ClickCTA", { content_name: where })}>
      {children}
    </Link>
  );
}
