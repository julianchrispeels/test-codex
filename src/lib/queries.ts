import { getSupabaseAdmin } from "@/lib/supabase";
import type {
  Client,
  ClientPlanResult,
  DayWithExercises,
  Exercise,
  Plan,
  PlanDay,
} from "@/lib/types";

/** Normaliza un DNI: quita espacios y puntos. */
export function normalizeDni(dni: string): string {
  return dni.replace(/[\s.]/g, "").trim();
}

// ---------------------------------------------------------------------
// Lectura pública: plan activo de un cliente por DNI
// ---------------------------------------------------------------------
export async function getActivePlanByDni(
  rawDni: string
): Promise<ClientPlanResult | null> {
  const dni = normalizeDni(rawDni);
  if (!dni) return null;

  const supabase = getSupabaseAdmin();

  const { data: client, error: clientError } = await supabase
    .from("clients")
    .select("id, dni, nombre")
    .eq("dni", dni)
    .maybeSingle();

  if (clientError) throw clientError;
  if (!client) return null;

  const { data: plan, error: planError } = await supabase
    .from("plans")
    .select("*")
    .eq("client_id", client.id)
    .eq("activo", true)
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (planError) throw planError;

  if (!plan) {
    return { client, plan: null };
  }

  const days = await getDaysWithExercises(plan.id);

  return {
    client,
    plan: { ...(plan as Plan), days },
  };
}

// ---------------------------------------------------------------------
// Lectura para el panel del entrenador
// ---------------------------------------------------------------------
export async function listClients(): Promise<Client[]> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("clients")
    .select("*")
    .order("nombre", { ascending: true });

  if (error) throw error;
  return (data as Client[]) ?? [];
}

export async function getClient(id: string): Promise<Client | null> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("clients")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  return (data as Client) ?? null;
}

/** Devuelve el plan activo de un cliente; si no existe, lo crea. */
export async function getOrCreateActivePlan(clientId: string): Promise<Plan> {
  const supabase = getSupabaseAdmin();

  const { data: existing, error: selectError } = await supabase
    .from("plans")
    .select("*")
    .eq("client_id", clientId)
    .eq("activo", true)
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (selectError) throw selectError;
  if (existing) return existing as Plan;

  const { data: created, error: insertError } = await supabase
    .from("plans")
    .insert({ client_id: clientId })
    .select("*")
    .single();

  if (insertError) throw insertError;
  return created as Plan;
}

export async function getDaysWithExercises(
  planId: string
): Promise<DayWithExercises[]> {
  const supabase = getSupabaseAdmin();

  const { data: days, error: daysError } = await supabase
    .from("plan_days")
    .select("*")
    .eq("plan_id", planId)
    .order("orden", { ascending: true });

  if (daysError) throw daysError;
  const dayList = (days as PlanDay[]) ?? [];
  if (dayList.length === 0) return [];

  const { data: exercises, error: exError } = await supabase
    .from("exercises")
    .select("*")
    .in(
      "day_id",
      dayList.map((d) => d.id)
    )
    .order("orden", { ascending: true });

  if (exError) throw exError;
  const exList = (exercises as Exercise[]) ?? [];

  return dayList.map((day) => ({
    ...day,
    exercises: exList.filter((e) => e.day_id === day.id),
  }));
}
