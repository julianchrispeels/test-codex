import Link from "next/link";
import { notFound } from "next/navigation";
import AdminHeader from "@/components/AdminHeader";
import ConfirmButton from "@/components/ConfirmButton";
import {
  getClient,
  getDaysWithExercises,
  getOrCreateActivePlan,
} from "@/lib/queries";
import type { DayWithExercises, Exercise } from "@/lib/types";
import {
  addDayAction,
  addExerciseAction,
  deleteDayAction,
  deleteExerciseAction,
  updateClientAction,
  updateDayAction,
  updateExerciseAction,
  updatePlanTitleAction,
} from "../../actions";

export const dynamic = "force-dynamic";

export default async function ClientDetailPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { error?: string };
}) {
  const client = await getClient(params.id);
  if (!client) notFound();

  const plan = await getOrCreateActivePlan(client.id);
  const days = await getDaysWithExercises(plan.id);

  return (
    <main className="min-h-screen bg-slate-50">
      <AdminHeader />

      <div className="max-w-5xl mx-auto px-4 py-8">
        <Link
          href="/admin"
          className="text-sm text-slate-500 hover:text-slate-800"
        >
          ← Volver a clientes
        </Link>

        {searchParams.error && (
          <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 px-4 py-3 mt-4">
            {searchParams.error}
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-3 mt-4">
          {/* Datos del cliente */}
          <section className="lg:col-span-1 space-y-4">
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <h2 className="text-lg font-bold mb-3">Datos del cliente</h2>
              <form action={updateClientAction} className="space-y-3">
                <input type="hidden" name="id" value={client.id} />
                <LabeledInput name="dni" label="DNI *" defaultValue={client.dni} />
                <LabeledInput
                  name="nombre"
                  label="Nombre *"
                  defaultValue={client.nombre}
                />
                <LabeledInput
                  name="telefono"
                  label="Teléfono"
                  defaultValue={client.telefono ?? ""}
                />
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Notas
                  </label>
                  <textarea
                    name="notas"
                    rows={3}
                    defaultValue={client.notas ?? ""}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-lg bg-slate-900 text-white font-semibold py-2 hover:bg-slate-700 transition"
                >
                  Guardar datos
                </button>
              </form>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <h2 className="text-lg font-bold mb-3">Título del plan</h2>
              <form action={updatePlanTitleAction} className="space-y-3">
                <input type="hidden" name="client_id" value={client.id} />
                <input type="hidden" name="plan_id" value={plan.id} />
                <input
                  type="text"
                  name="titulo"
                  defaultValue={plan.titulo}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
                />
                <button
                  type="submit"
                  className="w-full rounded-lg bg-slate-900 text-white font-semibold py-2 hover:bg-slate-700 transition"
                >
                  Guardar título
                </button>
              </form>
            </div>
          </section>

          {/* Plan: días y ejercicios */}
          <section className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Plan de entrenamiento</h2>
            </div>

            {days.map((day) => (
              <DayCard key={day.id} clientId={client.id} day={day} />
            ))}

            {/* Agregar día */}
            <form
              action={addDayAction}
              className="bg-white border border-dashed border-slate-300 rounded-xl p-4 flex flex-col sm:flex-row gap-3"
            >
              <input type="hidden" name="client_id" value={client.id} />
              <input
                type="text"
                name="titulo"
                placeholder="Nuevo día (ej. Día 1 - Pecho y tríceps)"
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
              />
              <button
                type="submit"
                className="rounded-lg bg-brand text-white font-semibold px-5 py-2 hover:bg-brand-dark transition"
              >
                + Agregar día
              </button>
            </form>
          </section>
        </div>
      </div>
    </main>
  );
}

function DayCard({
  clientId,
  day,
}: {
  clientId: string;
  day: DayWithExercises;
}) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      {/* Encabezado del día: editar título / eliminar */}
      <div className="bg-slate-100 px-4 py-3 flex flex-col sm:flex-row gap-2 sm:items-center">
        <form
          action={updateDayAction}
          className="flex-1 flex gap-2 items-center"
        >
          <input type="hidden" name="client_id" value={clientId} />
          <input type="hidden" name="day_id" value={day.id} />
          <input
            type="text"
            name="titulo"
            defaultValue={day.titulo}
            className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-brand"
          />
          <button
            type="submit"
            className="text-sm text-slate-700 hover:text-slate-900 border border-slate-300 rounded-lg px-3 py-1.5"
          >
            Guardar
          </button>
        </form>
        <form action={deleteDayAction}>
          <input type="hidden" name="client_id" value={clientId} />
          <input type="hidden" name="day_id" value={day.id} />
          <ConfirmButton
            message={`¿Eliminar "${day.titulo}" y sus ejercicios?`}
            className="text-sm text-red-600 hover:text-red-800 px-2 py-1.5"
          >
            Eliminar día
          </ConfirmButton>
        </form>
      </div>

      {/* Ejercicios existentes */}
      <div className="divide-y divide-slate-100">
        {day.exercises.map((ex) => (
          <ExerciseRow key={ex.id} clientId={clientId} exercise={ex} />
        ))}
        {day.exercises.length === 0 && (
          <p className="px-4 py-3 text-sm text-slate-400">
            Sin ejercicios todavía.
          </p>
        )}
      </div>

      {/* Agregar ejercicio */}
      <form
        action={addExerciseAction}
        className="bg-slate-50 px-4 py-3 grid grid-cols-2 sm:grid-cols-6 gap-2 items-end"
      >
        <input type="hidden" name="client_id" value={clientId} />
        <input type="hidden" name="day_id" value={day.id} />
        <MiniField name="nombre" label="Ejercicio *" className="col-span-2" />
        <MiniField name="series" label="Series" />
        <MiniField name="repeticiones" label="Reps" />
        <MiniField name="peso" label="Peso" />
        <MiniField name="descanso" label="Descanso" />
        <MiniField name="notas" label="Notas" className="col-span-2 sm:col-span-5" />
        <button
          type="submit"
          className="col-span-2 sm:col-span-1 rounded-lg bg-brand text-white text-sm font-semibold px-3 py-2 hover:bg-brand-dark transition"
        >
          + Agregar
        </button>
      </form>
    </div>
  );
}

function ExerciseRow({
  clientId,
  exercise,
}: {
  clientId: string;
  exercise: Exercise;
}) {
  return (
    <form
      action={updateExerciseAction}
      className="px-4 py-3 grid grid-cols-2 sm:grid-cols-6 gap-2 items-end"
    >
      <input type="hidden" name="client_id" value={clientId} />
      <input type="hidden" name="exercise_id" value={exercise.id} />
      <MiniField
        name="nombre"
        label="Ejercicio"
        defaultValue={exercise.nombre}
        className="col-span-2"
      />
      <MiniField name="series" label="Series" defaultValue={exercise.series ?? ""} />
      <MiniField
        name="repeticiones"
        label="Reps"
        defaultValue={exercise.repeticiones ?? ""}
      />
      <MiniField name="peso" label="Peso" defaultValue={exercise.peso ?? ""} />
      <MiniField
        name="descanso"
        label="Descanso"
        defaultValue={exercise.descanso ?? ""}
      />
      <MiniField
        name="notas"
        label="Notas"
        defaultValue={exercise.notas ?? ""}
        className="col-span-2 sm:col-span-4"
      />
      <button
        type="submit"
        className="rounded-lg border border-slate-300 text-slate-700 text-sm font-medium px-3 py-2 hover:bg-slate-100 transition"
      >
        Guardar
      </button>
      <DeleteExerciseButton nombre={exercise.nombre} />
    </form>
  );
}

/**
 * Botón de eliminar ejercicio. Vive dentro del mismo <form> de edición y
 * usa `formAction` para enviar los datos (client_id + exercise_id) a la
 * acción de borrado en lugar de a la de actualización.
 */
function DeleteExerciseButton({ nombre }: { nombre: string }) {
  return (
    <button
      type="submit"
      formAction={deleteExerciseAction}
      formNoValidate
      className="rounded-lg text-red-600 text-sm font-medium px-3 py-2 hover:bg-red-50 transition"
      title={`Eliminar ${nombre}`}
    >
      Eliminar
    </button>
  );
}

function LabeledInput({
  name,
  label,
  defaultValue,
}: {
  name: string;
  label: string;
  defaultValue?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1">
        {label}
      </label>
      <input
        type="text"
        name={name}
        defaultValue={defaultValue}
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
      />
    </div>
  );
}

function MiniField({
  name,
  label,
  defaultValue,
  className = "",
}: {
  name: string;
  label: string;
  defaultValue?: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="block text-xs font-medium text-slate-500 mb-1">
        {label}
      </label>
      <input
        type="text"
        name={name}
        defaultValue={defaultValue}
        className="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
      />
    </div>
  );
}
