import { ToastProvider } from "@/components/ui/ToastProvider";

export default function PatientsLayout({ children }: { children: React.ReactNode }) {
  return <ToastProvider>{children}</ToastProvider>;
}

