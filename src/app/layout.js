import { Inter } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/Sidebar";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "Hospital Console",
  description: "Clean, focused patient management dashboard",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-slate-50 text-slate-900`}>
        <div className="app-shell">
          <Sidebar />
          <main className="main-content">
            <div className="max-w-6xl mx-auto py-10">
              {children}
            </div>
          </main>
        </div>
      </body>
    </html>
  );
}
