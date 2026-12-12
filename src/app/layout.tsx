import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Guia SleepRun do GM Krikor",
  description:
    "Guia das partidas da série SleepRun do GM Krikor (SleepReRun), temporadas 1 a 7, com o vídeo de cada partida.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <header className="border-b border-borda">
          <nav className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-3">
            <Link href="/" className="font-semibold text-destaque">
              Guia SleepRun
            </Link>
            <Link href="/creditos/" className="text-sm text-suave hover:text-foreground">
              Créditos
            </Link>
          </nav>
        </header>
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">{children}</main>
        <footer className="border-t border-borda py-6 text-center text-sm text-suave">
          Projeto de fã, sem fins lucrativos.{" "}
          <Link href="/creditos/" className="underline">
            Ver créditos
          </Link>
        </footer>
      </body>
    </html>
  );
}
