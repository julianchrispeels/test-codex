import { NextRequest, NextResponse } from "next/server";
import { getActivePlanByDni } from "@/lib/queries";

/**
 * Endpoint público: dado un DNI devuelve el plan activo del cliente.
 * GET /api/plan?dni=12345678
 */
export async function GET(request: NextRequest) {
  const dni = request.nextUrl.searchParams.get("dni") ?? "";

  if (!dni.trim()) {
    return NextResponse.json(
      { error: "Ingresá tu DNI." },
      { status: 400 }
    );
  }

  try {
    const result = await getActivePlanByDni(dni);

    if (!result) {
      return NextResponse.json(
        { error: "No encontramos un cliente con ese DNI." },
        { status: 404 }
      );
    }

    return NextResponse.json(result);
  } catch (err) {
    console.error("Error consultando el plan:", err);
    return NextResponse.json(
      { error: "Ocurrió un error al consultar el plan. Intentá de nuevo." },
      { status: 500 }
    );
  }
}
