'use client';

import { usePathname } from "next/navigation";
import Sidebar from "@/components/Sidebar";

export default function SidebarWrapper({ children }) {
  const pathname = usePathname();
  const isLoginPage = pathname === "/login";

  if (isLoginPage) return children;

  return (
    <>
      <Sidebar />
      <div className="main-content" style={{ minHeight: '100vh' }}>
        <div className="container-fluid">
          {children}
        </div>
      </div>
    </>
  );
}
