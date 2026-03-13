import { Inter } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/Sidebar";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "Hospital VitalSync - Doctor Dashboard",
  description: "Advanced patient management system",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Sidebar />
        <div className="main-content">
          <div className="max-w-6xl mx-auto">
            {children}
          </div>
        </div>
      </body>
    </html>
  );
}
