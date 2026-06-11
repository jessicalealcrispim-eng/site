"use client";

import { useEffect, useState } from "react";

type Status = {
  gateway: {
    health: any;
    systemd: Record<string, string>;
  };
  model: { primary?: string } | null;
  audio: {
    enabled: boolean;
    language: string;
    echoTranscript: boolean;
    echoFormat: string;
  } | null;
  telegram: {
    dmPolicy: string | null;
    allowFrom: string[] | null;
  };
  lastAudioTranscript: string | null;
};

export default function StatusPage() {
  const [status, setStatus] = useState<Status | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/luke/status");
      if (!res.ok) throw new Error(`Erro ${res.status}`);
      const data = await res.json();
      setStatus(data);
    } catch (e: any) {
      setError(e.message || "Falha ao carregar status");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const isOnline = status?.gateway?.health?.ok === true;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold">Status do Luke</h1>
        <button
          onClick={load}
          className="text-sm border rounded px-3 py-1 hover:bg-slate-100"
        >
          Atualizar
        </button>
      </div>

      {loading && <p className="text-sm text-slate-500">Carregando...</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}

      {status && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Card title="Gateway">
            <StatusBadge online={isOnline} />
            <dl className="mt-2 text-sm space-y-1">
              <Row label="Estado" value={status.gateway.systemd?.ActiveState ?? "—"} />
              <Row label="Substate" value={status.gateway.systemd?.SubState ?? "—"} />
              <Row
                label="Iniciado em"
                value={status.gateway.systemd?.ExecMainStartTimestamp ?? "—"}
              />
            </dl>
          </Card>

          <Card title="Modelo ativo">
            <p className="text-sm">{status.model?.primary ?? "—"}</p>
          </Card>

          <Card title="Transcrição de áudio">
            <dl className="text-sm space-y-1">
              <Row label="Ativada" value={status.audio?.enabled ? "Sim" : "Não"} />
              <Row label="Idioma" value={status.audio?.language ?? "—"} />
              <Row
                label="Eco da transcrição"
                value={status.audio?.echoTranscript ? "Sim" : "Não"}
              />
            </dl>
            {status.lastAudioTranscript && (
              <p className="mt-2 text-sm text-slate-600">
                Última transcrição: <em>"{status.lastAudioTranscript}"</em>
              </p>
            )}
          </Card>

          <Card title="Telegram">
            <dl className="text-sm space-y-1">
              <Row label="Política de DM" value={status.telegram?.dmPolicy ?? "—"} />
              <Row
                label="Permitidos"
                value={(status.telegram?.allowFrom || []).join(", ") || "—"}
              />
            </dl>
          </Card>
        </div>
      )}
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-lg shadow p-4">
      <h2 className="text-sm font-semibold text-slate-500 mb-2">{title}</h2>
      {children}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-2">
      <dt className="text-slate-500">{label}</dt>
      <dd className="text-right break-all">{value}</dd>
    </div>
  );
}

function StatusBadge({ online }: { online: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-2 text-sm font-medium ${
        online ? "text-green-700" : "text-red-700"
      }`}
    >
      <span
        className={`h-2 w-2 rounded-full ${online ? "bg-green-500" : "bg-red-500"}`}
      />
      {online ? "Online" : "Offline"}
    </span>
  );
}
