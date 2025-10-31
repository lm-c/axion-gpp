import { Sidebar } from "@/components/sidebar";

export default function CadastrosLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-[calc(100vh-4rem)]">{/* 4rem ~ h-16 header */}
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}