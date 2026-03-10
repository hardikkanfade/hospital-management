import { ToastProvider } from "@/components/ui/ToastProvider";

export default function PrescriptionsLayout({ children }: { children: React.ReactNode }) {
  return <ToastProvider>{children}</ToastProvider>;
}

