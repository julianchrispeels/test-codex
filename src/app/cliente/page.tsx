"use client";

import Link from "next/link";
import { useState } from "react";
import type { ClientPlanResult } from "@/lib/types";

const siteName = process.env.NEXT_PUBLIC_SITE_NAME ?? "Josefitness";

export default function ClientePage() {
  const [dni, setDni] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ClientPlanResult | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);

    if (!dni.trim()) {
      setError("Ingresá tu DNI.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/plan?dni=${encodeURIComponent(dni.trim())}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "No se pudo obtener el plan.");
        return;
      }
      setResult(data as ClientPlanResult);
    } catch {
      setError("Ocurrió un error de conexión. Intentá de nuevo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="bg-slate-900 text-white">
        <div className="max-w-3xl mx-auto px-4 py-5 flex items-center justify-between">
          <Link href="/" className="font-bold text-lg">
            {siteName}
          </Link>
          <span className="text-slate-300 text-sm">Portal del cliente</span>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-10">
        <h1 className="text-2xl font-bold mb-2">Consultá tu plan</h1>
        <p className="text-slate-500 mb-6">
          Ingresá tu DNI para ver el plan de entrenamiento que armó tu
          entrenador.
        </p>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col sm:flex-row gap-3 mb-8"
        >
          <input
            type="text"
            inputMode="numeric"
            value={dni}
            onChange={(e) => setDni(e.target.value)}
            placeholder="Ej: 30123456"
            className="flex-1 rounded-lg border border-slate-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand"
            aria-label="DNI"
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-brand text-white font-semibold px-6 py-3 hover:bg-brand-dark transition disabled:opacity-60"
          >
            {loading ? "Buscando..." : "Ver mi plan"}
          </button>
        </form>

        {error && (
          <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 px-4 py-3 mb-6">
            {error}
          </div>
        )}

        {result && <PlanView result={result} />}
      </div>
    </main>
  );
}

function PlanView({ result }: { result: ClientPlanResult }) {
  const { client, plan } = result;

  return (
    <section>
      <div className="rounded-xl bg-white border border-slate-200 p-5 mb-6">
        <p className="text-sm text-slate-500">Hola</p>
        <h2 className="text-xl font-bold">{client.nombre}</h2>
        <p className="text-slate-400 text-sm">DNI {client.dni}</p>
      </div>

      {!plan ? (
        <div className="rounded-lg bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3">
          Todavía no tenés un plan activo cargado. Hablá con tu entrenador.
        </div>
      ) : (
        <div>
          <h3 className="text-lg font-bold mb-4">{plan.titulo}</h3>

          {plan.days.length === 0 ? (
            <div className="rounded-lg bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3">
              Tu plan todavía no tiene días cargados.
            </div>
          ) : (
            <div className="space-y-6">
              {plan.days.map((day) => (
                <div
                  key={day.id}
                  className="rounded-xl bg-white border border-slate-200 overflow-hidden"
                >
                  <div className="bg-slate-900 text-white px-5 py-3 font-semibold">
                    {day.titulo}
                  </div>
                  {day.exercises.length === 0 ? (
                    <p className="px-5 py-4 text-slate-400 text-sm">
                      Sin ejercicios en este día.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead className="bg-slate-100 text-slate-600">
                          <tr>
                            <th className="text-left px-4 py-2">Ejercicio</th>
                            <th className="text-left px-4 py-2">Series</th>
                            <th className="text-left px-4 py-2">Reps</th>
                            <th className="text-left px-4 py-2">Peso</th>
                            <th className="text-left px-4 py-2">Descanso</th>
                            <th className="text-left px-4 py-2">Notas</th>
                          </tr>
                        </thead>
                        <tbody>
                          {day.exercises.map((ex) => (
                            <tr
                              key={ex.id}
                              className="border-t border-slate-100"
                            >
                              <td className="px-4 py-2 font-medium">
                                {ex.nombre}
                              </td>
                              <td className="px-4 py-2">{ex.series || "—"}</td>
                              <td className="px-4 py-2">
                                {ex.repeticiones || "—"}
                              </td>
                              <td className="px-4 py-2">{ex.peso || "—"}</td>
                              <td className="px-4 py-2">{ex.descanso || "—"}</td>
                              <td className="px-4 py-2 text-slate-500">
                                {ex.notas || "—"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
