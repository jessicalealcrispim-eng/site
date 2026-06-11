"use client";

import { useEffect, useState } from "react";

type Config = {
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
};

export default function ConfiguracoesPage() {
  const [config, setConfig] = useState<Config | null>(null);
  const [model, setModel] = useState("");
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [audioLanguage, setAudioLanguage] = useState("pt");
  const [echoTranscript, setEchoTranscript] = useState(false);
  const [echoFormat, setEchoFormat] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/luke/config");
      if (!res.ok) throw new Error(`Erro ${res.status}`);
      const data: Config = await res.json();
      setConfig(data);
      setModel(data.model?.primary ?? "");
      setAudioEnabled(!!data.audio?.enabled);
      setAudioLanguage(data.audio?.language ?? "pt");
      setEchoTranscript(!!data.audio?.echoTranscript);
      setEchoFormat(data.audio?.echoFormat ?? "");
    } catch (e: any) {
      setError(e.message || "Falha ao carregar configurações");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch("/api/luke/config", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model,
          audio: {
            enabled: audioEnabled,
            language: audioLanguage,
            echoTranscript,
            echoFormat,
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || `Erro ${res.status}`);

      setSuccess("Configurações salvas. O agente foi reiniciado.");
      await load();
    } catch (e: any) {
      setError(e.message || "Falha ao salvar configurações");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="text-sm text-slate-500">Carregando...</p>;

  return (
    <div className="space-y-4 max-w-lg">
      <h1 className="text-lg font-semibold">Configurações do Luke</h1>

      {error && <p className="text-sm text-red-600">{error}</p>}
      {success && <p className="text-sm text-green-700">{success}</p>}

      <form onSubmit={handleSave} className="bg-white rounded-lg shadow p-4 space-y-4">
        <div className="space-y-1">
          <label className="text-sm font-medium" htmlFor="model">
            Modelo padrão
          </label>
          <input
            id="model"
            type="text"
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="w-full border rounded px-3 py-2 text-sm font-mono"
          />
        </div>

        <fieldset className="space-y-3 border-t pt-4">
          <legend className="text-sm font-semibold text-slate-500 mb-1">
            Transcrição de áudio
          </legend>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={audioEnabled}
              onChange={(e) => setAudioEnabled(e.target.checked)}
            />
            Ativar transcrição de áudio
          </label>

          <div className="space-y-1">
            <label className="text-sm font-medium" htmlFor="language">
              Idioma
            </label>
            <input
              id="language"
              type="text"
              value={audioLanguage}
              onChange={(e) => setAudioLanguage(e.target.value)}
              className="w-full border rounded px-3 py-2 text-sm font-mono"
            />
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={echoTranscript}
              onChange={(e) => setEchoTranscript(e.target.checked)}
            />
            Responder com a transcrição (eco)
          </label>

          <div className="space-y-1">
            <label className="text-sm font-medium" htmlFor="echoFormat">
              Formato do eco
            </label>
            <input
              id="echoFormat"
              type="text"
              value={echoFormat}
              onChange={(e) => setEchoFormat(e.target.value)}
              className="w-full border rounded px-3 py-2 text-sm font-mono"
              placeholder='📝 Ouvi: "{transcript}"'
            />
            <p className="text-xs text-slate-400">
              Use <code>{"{transcript}"}</code> onde o texto transcrito deve aparecer.
            </p>
          </div>
        </fieldset>

        <div className="border-t pt-4 text-sm text-slate-500">
          <p>
            Telegram: política <strong>{config?.telegram?.dmPolicy ?? "—"}</strong>,
            permitidos: {(config?.telegram?.allowFrom || []).join(", ") || "—"}
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full bg-slate-900 text-white rounded py-2 text-sm font-medium disabled:opacity-50"
        >
          {saving ? "Salvando..." : "Salvar e reiniciar agente"}
        </button>
      </form>
    </div>
  );
}
