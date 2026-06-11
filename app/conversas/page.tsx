"use client";

import { useEffect, useState } from "react";

type Message = {
  role: "user" | "assistant";
  text: string;
  timestamp: string;
};

export default function ConversasPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/luke/conversations?limit=50");
      if (!res.ok) throw new Error(`Erro ${res.status}`);
      const data = await res.json();
      setMessages(data.messages || []);
    } catch (e: any) {
      setError(e.message || "Falha ao carregar conversas");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold">Conversas com a Jéssica</h1>
        <button
          onClick={load}
          className="text-sm border rounded px-3 py-1 hover:bg-slate-100"
        >
          Atualizar
        </button>
      </div>

      {loading && <p className="text-sm text-slate-500">Carregando...</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="space-y-2">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`max-w-[80%] rounded-lg px-3 py-2 text-sm whitespace-pre-wrap ${
              m.role === "user"
                ? "bg-white shadow ml-0 mr-auto"
                : "bg-slate-900 text-white ml-auto mr-0"
            }`}
          >
            <p>{m.text}</p>
            <p
              className={`mt-1 text-[10px] ${
                m.role === "user" ? "text-slate-400" : "text-slate-300"
              }`}
            >
              {new Date(m.timestamp).toLocaleString("pt-BR")}
            </p>
          </div>
        ))}
        {!loading && messages.length === 0 && (
          <p className="text-sm text-slate-500">Nenhuma mensagem encontrada.</p>
        )}
      </div>
    </div>
  );
}
