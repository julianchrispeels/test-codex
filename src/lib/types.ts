export interface Client {
  id: string;
  dni: string;
  nombre: string;
  telefono: string | null;
  notas: string | null;
  created_at: string;
}

export interface Plan {
  id: string;
  client_id: string;
  titulo: string;
  activo: boolean;
  created_at: string;
  updated_at: string;
}

export interface PlanDay {
  id: string;
  plan_id: string;
  titulo: string;
  orden: number;
}

export interface Exercise {
  id: string;
  day_id: string;
  nombre: string;
  series: string | null;
  repeticiones: string | null;
  peso: string | null;
  descanso: string | null;
  notas: string | null;
  orden: number;
}

// Estructuras compuestas usadas para renderizar un plan completo
export interface DayWithExercises extends PlanDay {
  exercises: Exercise[];
}

export interface PlanWithDays extends Plan {
  days: DayWithExercises[];
}

export interface ClientPlanResult {
  client: Pick<Client, "id" | "dni" | "nombre">;
  plan: PlanWithDays | null;
}
