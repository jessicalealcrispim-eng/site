import type { Metadata } from "next";
import "./globals.css";
import Nav from "@/components/Nav";

export const metadata: Metadata = {
  title: "Painel Luke",
  description: "Painel de monitoramento e configuração do agente Luke",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body>
        <div className="min-h-screen flex flex-col">
          <Nav />
          <main className="flex-1 max-w-4xl w-full mx-auto p-4">{children}</main>
        </div>
      </body>
    </html>
  );
}
