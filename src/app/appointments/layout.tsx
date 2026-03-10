import { ToastProvider } from "@/components/ui/ToastProvider";

export default function AppointmentsLayout({ children }: { children: React.ReactNode }) {
  return <ToastProvider>{children}</ToastProvider>;
}

