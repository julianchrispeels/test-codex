import { SignJWT, jwtVerify } from "jose";

/**
 * Autenticación del entrenador.
 *
 * Hay un único entrenador cuyas credenciales viven en variables de
 * entorno (TRAINER_USERNAME / TRAINER_PASSWORD). Tras un login válido se
 * emite un JWT firmado con AUTH_SECRET y se guarda en una cookie httpOnly.
 */

export const SESSION_COOKIE = "josefitness_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 8; // 8 horas

function getSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret) {
    throw new Error("Falta la variable de entorno AUTH_SECRET.");
  }
  return new TextEncoder().encode(secret);
}

/** Compara las credenciales recibidas contra las del entorno. */
export function checkCredentials(username: string, password: string): boolean {
  const expectedUser = process.env.TRAINER_USERNAME;
  const expectedPass = process.env.TRAINER_PASSWORD;

  if (!expectedUser || !expectedPass) {
    throw new Error(
      "Faltan las variables de entorno TRAINER_USERNAME y/o TRAINER_PASSWORD."
    );
  }

  // Comparación en tiempo (lo más) constante posible para evitar timing attacks.
  return (
    safeEqual(username, expectedUser) && safeEqual(password, expectedPass)
  );
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return result === 0;
}

/** Genera un JWT de sesión para el entrenador. */
export async function createSessionToken(username: string): Promise<string> {
  return new SignJWT({ role: "trainer", sub: username })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(getSecret());
}

/** Verifica un JWT de sesión. Devuelve true si es válido. */
export async function verifySessionToken(token: string): Promise<boolean> {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    return payload.role === "trainer";
  } catch {
    return false;
  }
}

export const SESSION_MAX_AGE = SESSION_DURATION_SECONDS;
