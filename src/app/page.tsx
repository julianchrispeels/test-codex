import Link from "next/link";

const siteName = process.env.NEXT_PUBLIC_SITE_NAME ?? "Josefitness";

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 py-16 bg-gradient-to-b from-slate-900 to-slate-700 text-white">
      <div className="max-w-2xl w-full text-center">
        <p className="uppercase tracking-[0.3em] text-brand-light text-sm mb-3">
          Gimnasio
        </p>
        <h1 className="text-5xl sm:text-6xl font-extrabold mb-4">
          {siteName}
        </h1>
        <p className="text-slate-300 text-lg mb-12">
          Planes de entrenamiento personalizados. Elegí cómo querés ingresar.
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <Link
            href="/cliente"
            className="group rounded-2xl bg-white text-slate-900 p-8 shadow-lg hover:shadow-2xl transition hover:-translate-y-1"
          >
            <div className="text-4xl mb-3">🏋️</div>
            <h2 className="text-xl font-bold mb-1">Soy cliente</h2>
            <p className="text-slate-500 text-sm">
              Ingresá tu DNI y mirá el plan que te armó tu entrenador.
            </p>
          </Link>

          <Link
            href="/admin"
            className="group rounded-2xl bg-brand text-white p-8 shadow-lg hover:shadow-2xl transition hover:-translate-y-1 hover:bg-brand-dark"
          >
            <div className="text-4xl mb-3">🧑‍🏫</div>
            <h2 className="text-xl font-bold mb-1">Soy entrenador</h2>
            <p className="text-green-50 text-sm">
              Gestioná tus clientes y armá sus planes de entrenamiento.
            </p>
          </Link>
        </div>
      </div>

      <footer className="mt-16 text-slate-400 text-sm">
        © {new Date().getFullYear()} {siteName}
      </footer>
    </main>
  );
}
