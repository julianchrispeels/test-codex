"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import { getOrCreateActivePlan, normalizeDni } from "@/lib/queries";
import { getSupabaseAdmin } from "@/lib/supabase";

/**
 * Guard de seguridad para server actions. Aunque el middleware protege las
 * páginas /admin, las server actions se invocan vía POST y deben validar la
 * sesión por su cuenta.
 */
async function requireTrainer(): Promise<void> {
  const token = cookies().get(SESSION_COOKIE)?.value;
  const valid = token ? await verifySessionToken(token) : false;
  if (!valid) {
    redirect("/admin/login");
  }
}

function str(form: FormData, key: string): string {
  return String(form.get(key) ?? "").trim();
}

function nullable(form: FormData, key: string): string | null {
  const v = str(form, key);
  return v === "" ? null : v;
}

// ---------------------------------------------------------------------
// Clientes
// ---------------------------------------------------------------------
export async function createClientAction(form: FormData) {
  await requireTrainer();
  const supabase = getSupabaseAdmin();

  const dni = normalizeDni(str(form, "dni"));
  const nombre = str(form, "nombre");

  if (!dni || !nombre) {
    redirect("/admin?error=" + encodeURIComponent("DNI y nombre son obligatorios."));
  }

  const { error } = await supabase.from("clients").insert({
    dni,
    nombre,
    telefono: nullable(form, "telefono"),
    notas: nullable(form, "notas"),
  });

  if (error) {
    const msg =
      error.code === "23505"
        ? "Ya existe un cliente con ese DNI."
        : "No se pudo crear el cliente.";
    redirect("/admin?error=" + encodeURIComponent(msg));
  }

  revalidatePath("/admin");
  redirect("/admin");
}

export async function updateClientAction(form: FormData) {
  await requireTrainer();
  const supabase = getSupabaseAdmin();

  const id = str(form, "id");
  const dni = normalizeDni(str(form, "dni"));
  const nombre = str(form, "nombre");

  if (!id || !dni || !nombre) {
    redirect(`/admin/clientes/${id}?error=` + encodeURIComponent("Datos incompletos."));
  }

  const { error } = await supabase
    .from("clients")
    .update({
      dni,
      nombre,
      telefono: nullable(form, "telefono"),
      notas: nullable(form, "notas"),
    })
    .eq("id", id);

  if (error) {
    const msg =
      error.code === "23505"
        ? "Ya existe otro cliente con ese DNI."
        : "No se pudo actualizar el cliente.";
    redirect(`/admin/clientes/${id}?error=` + encodeURIComponent(msg));
  }

  revalidatePath(`/admin/clientes/${id}`);
  redirect(`/admin/clientes/${id}`);
}

export async function deleteClientAction(form: FormData) {
  await requireTrainer();
  const supabase = getSupabaseAdmin();

  const id = str(form, "id");
  if (id) {
    await supabase.from("clients").delete().eq("id", id);
  }

  revalidatePath("/admin");
  redirect("/admin");
}

// ---------------------------------------------------------------------
// Plan
// ---------------------------------------------------------------------
export async function updatePlanTitleAction(form: FormData) {
  await requireTrainer();
  const supabase = getSupabaseAdmin();

  const clientId = str(form, "client_id");
  const planId = str(form, "plan_id");
  const titulo = str(form, "titulo") || "Plan de entrenamiento";

  await supabase
    .from("plans")
    .update({ titulo, updated_at: new Date().toISOString() })
    .eq("id", planId);

  revalidatePath(`/admin/clientes/${clientId}`);
  redirect(`/admin/clientes/${clientId}`);
}

// ---------------------------------------------------------------------
// Días
// ---------------------------------------------------------------------
export async function addDayAction(form: FormData) {
  await requireTrainer();
  const supabase = getSupabaseAdmin();

  const clientId = str(form, "client_id");
  const titulo = str(form, "titulo");
  if (!titulo) {
    redirect(`/admin/clientes/${clientId}?error=` + encodeURIComponent("El día necesita un título."));
  }

  // Aseguramos que exista un plan activo para este cliente.
  const plan = await getOrCreateActivePlan(clientId);

  // Calculamos el orden como el siguiente disponible.
  const { count } = await supabase
    .from("plan_days")
    .select("*", { count: "exact", head: true })
    .eq("plan_id", plan.id);

  await supabase.from("plan_days").insert({
    plan_id: plan.id,
    titulo,
    orden: count ?? 0,
  });

  await touchPlan(plan.id);
  revalidatePath(`/admin/clientes/${clientId}`);
  redirect(`/admin/clientes/${clientId}`);
}

export async function updateDayAction(form: FormData) {
  await requireTrainer();
  const supabase = getSupabaseAdmin();

  const clientId = str(form, "client_id");
  const dayId = str(form, "day_id");
  const titulo = str(form, "titulo");

  if (dayId && titulo) {
    await supabase.from("plan_days").update({ titulo }).eq("id", dayId);
  }

  revalidatePath(`/admin/clientes/${clientId}`);
  redirect(`/admin/clientes/${clientId}`);
}

export async function deleteDayAction(form: FormData) {
  await requireTrainer();
  const supabase = getSupabaseAdmin();

  const clientId = str(form, "client_id");
  const dayId = str(form, "day_id");

  if (dayId) {
    await supabase.from("plan_days").delete().eq("id", dayId);
  }

  revalidatePath(`/admin/clientes/${clientId}`);
  redirect(`/admin/clientes/${clientId}`);
}

// ---------------------------------------------------------------------
// Ejercicios
// ---------------------------------------------------------------------
export async function addExerciseAction(form: FormData) {
  await requireTrainer();
  const supabase = getSupabaseAdmin();

  const clientId = str(form, "client_id");
  const dayId = str(form, "day_id");
  const nombre = str(form, "nombre");

  if (!dayId || !nombre) {
    redirect(`/admin/clientes/${clientId}?error=` + encodeURIComponent("El ejercicio necesita un nombre."));
  }

  const { count } = await supabase
    .from("exercises")
    .select("*", { count: "exact", head: true })
    .eq("day_id", dayId);

  await supabase.from("exercises").insert({
    day_id: dayId,
    nombre,
    series: nullable(form, "series"),
    repeticiones: nullable(form, "repeticiones"),
    peso: nullable(form, "peso"),
    descanso: nullable(form, "descanso"),
    notas: nullable(form, "notas"),
    orden: count ?? 0,
  });

  revalidatePath(`/admin/clientes/${clientId}`);
  redirect(`/admin/clientes/${clientId}`);
}

export async function updateExerciseAction(form: FormData) {
  await requireTrainer();
  const supabase = getSupabaseAdmin();

  const clientId = str(form, "client_id");
  const exerciseId = str(form, "exercise_id");
  const nombre = str(form, "nombre");

  if (exerciseId && nombre) {
    await supabase
      .from("exercises")
      .update({
        nombre,
        series: nullable(form, "series"),
        repeticiones: nullable(form, "repeticiones"),
        peso: nullable(form, "peso"),
        descanso: nullable(form, "descanso"),
        notas: nullable(form, "notas"),
      })
      .eq("id", exerciseId);
  }

  revalidatePath(`/admin/clientes/${clientId}`);
  redirect(`/admin/clientes/${clientId}`);
}

export async function deleteExerciseAction(form: FormData) {
  await requireTrainer();
  const supabase = getSupabaseAdmin();

  const clientId = str(form, "client_id");
  const exerciseId = str(form, "exercise_id");

  if (exerciseId) {
    await supabase.from("exercises").delete().eq("id", exerciseId);
  }

  revalidatePath(`/admin/clientes/${clientId}`);
  redirect(`/admin/clientes/${clientId}`);
}

async function touchPlan(planId: string) {
  const supabase = getSupabaseAdmin();
  await supabase
    .from("plans")
    .update({ updated_at: new Date().toISOString() })
    .eq("id", planId);
}
