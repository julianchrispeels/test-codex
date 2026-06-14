import Link from "next/link";
import AdminHeader from "@/components/AdminHeader";
import { listClients } from "@/lib/queries";
import ConfirmButton from "@/components/ConfirmButton";
import { createClientAction, deleteClientAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function AdminDashboard({
  searchParams,
}: {
  searchParams: { error?: string };
}) {
  const clients = await listClients();

  return (
    <main className="min-h-screen bg-slate-50">
      <AdminHeader />

      <div className="max-w-5xl mx-auto px-4 py-8">
        {searchParams.error && (
          <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 px-4 py-3 mb-6">
            {searchParams.error}
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Alta de cliente */}
          <section className="lg:col-span-1">
            <h2 className="text-lg font-bold mb-3">Nuevo cliente</h2>
            <form
              action={createClientAction}
              className="bg-white border border-slate-200 rounded-xl p-4 space-y-3"
            >
              <Field name="dni" label="DNI *" placeholder="30123456" />
              <Field name="nombre" label="Nombre *" placeholder="Juan Pérez" />
              <Field name="telefono" label="Teléfono" placeholder="Opcional" />
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Notas
                </label>
                <textarea
                  name="notas"
                  rows={2}
                  placeholder="Opcional"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-lg bg-brand text-white font-semibold py-2 hover:bg-brand-dark transition"
              >
                Agregar cliente
              </button>
            </form>
          </section>

          {/* Lista de clientes */}
          <section className="lg:col-span-2">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-bold">
                Clientes{" "}
                <span className="text-slate-400 font-normal">
                  ({clients.length})
                </span>
              </h2>
            </div>

            {clients.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-500">
                Todavía no cargaste clientes. Agregá el primero desde el
                formulario.
              </div>
            ) : (
              <ul className="space-y-2">
                {clients.map((c) => (
                  <li
                    key={c.id}
                    className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between gap-3"
                  >
                    <Link
                      href={`/admin/clientes/${c.id}`}
                      className="flex-1 min-w-0"
                    >
                      <p className="font-semibold truncate">{c.nombre}</p>
                      <p className="text-sm text-slate-500">
                        DNI {c.dni}
                        {c.telefono ? ` · ${c.telefono}` : ""}
                      </p>
                    </Link>
                    <div className="flex items-center gap-2 shrink-0">
                      <Link
                        href={`/admin/clientes/${c.id}`}
                        className="text-sm text-brand-dark font-medium hover:underline"
                      >
                        Editar plan →
                      </Link>
                      <form action={deleteClientAction}>
                        <input type="hidden" name="id" value={c.id} />
                        <ConfirmButton
                          message={`¿Eliminar a ${c.nombre} y todo su plan? Esta acción no se puede deshacer.`}
                          className="text-sm text-red-600 hover:text-red-800"
                        >
                          Eliminar
                        </ConfirmButton>
                      </form>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

function Field({
  name,
  label,
  placeholder,
}: {
  name: string;
  label: string;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1">
        {label}
      </label>
      <input
        type="text"
        name={name}
        placeholder={placeholder}
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
      />
    </div>
  );
}
