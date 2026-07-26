import { ToasterProvider } from "@/components/Toaster";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <ToasterProvider>
      <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-32 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-photon-700/25 blur-3xl" />
          <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-teal-600/10 blur-3xl" />
        </div>
        <div className="relative w-full max-w-md">{children}</div>
      </main>
    </ToasterProvider>
  );
}
