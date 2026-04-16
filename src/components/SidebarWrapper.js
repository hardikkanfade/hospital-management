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
      <div className="main-content" style={{ paddingLeft: '320px', minHeight: '100vh' }}>
        <div className="container-fluid py-4">
          {children}
        </div>
      </div>
    </>
  );
}
