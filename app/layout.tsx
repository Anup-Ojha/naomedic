import type { Metadata } from "next";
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
  title: "Nao Medical - Doctor-Patient Translation",
  description: "Real-time translation for better healthcare communication",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-slate-50 text-slate-900 min-h-screen flex flex-col`}
      >
        <header className="bg-white border-b-2 border-slate-200 sticky top-0 z-50 shadow-sm">
          <div className="w-full px-6 sm:px-8 lg:px-12 h-20 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-2xl">+</span>
              </div>
              <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
                Nao Medical
              </h1>
            </div>
          </div>
        </header>

        <main className="flex-grow flex flex-col">
          {children}
        </main>

        <footer className="bg-white border-t border-slate-100 py-1 mt-auto">
          <div className="w-full px-6 text-center text-base text-slate-500">
            &copy; {new Date().getFullYear()} Nao Medical. All rights reserved.
          </div>
        </footer>
      </body>
    </html>
  );
}
