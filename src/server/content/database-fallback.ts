import "server-only";
import { Prisma } from "@/generated/prisma/client";

const retryDelayMs = 10_000;
let retryAfter = 0;

function isDatabaseUnavailable(error: unknown): boolean {
  if (typeof error === "object" && error !== null) {
    const candidate = error as {
      code?: unknown;
      cause?: { code?: unknown; message?: unknown };
      message?: unknown;
    };
    const directCode = typeof candidate.code === "string" ? candidate.code : "";
    const causeCode =
      typeof candidate.cause?.code === "string" ? candidate.cause.code : "";
    if (
      ["ECONNREFUSED", "ETIMEDOUT", "ENOTFOUND", "EHOSTUNREACH", "ENETUNREACH"].includes(directCode)
      || ["ECONNREFUSED", "ETIMEDOUT", "ENOTFOUND", "EHOSTUNREACH", "ENETUNREACH"].includes(causeCode)
    ) {
      return true;
    }
    const message =
      typeof candidate.message === "string"
        ? candidate.message
        : typeof candidate.cause?.message === "string"
          ? candidate.cause.message
          : "";
    if (
      /can't reach database server|could not connect|connection refused|database server.*not running|connect ECONNREFUSED|connect ETIMEDOUT/i.test(message)
      || /error in connector|failed to connect|socket.*closed|connection.*closed/i.test(message)
      || /denied access|P2010|28P01|password authentication failed|authentication failed/i.test(message)
    ) {
      return true;
    }
  }
  if (error instanceof Prisma.PrismaClientInitializationError) {
    return ["P1000", "P1001", "P1002", "P1008", "P1017"].includes(error.errorCode ?? "");
  }
  if (!(error instanceof Prisma.PrismaClientKnownRequestError)) return false;
  if (["P1000", "P1001", "P1002", "P1008", "P1017"].includes(error.code)) return true;
  if (error.code !== "P2010") return false;
  if (error.meta?.code === "28P01") return true;
  const message =
    typeof error.message === "string"
      ? error.message
      : "";
  return /denied access|password authentication failed|authentication failed/i.test(message);
}

export async function readWithDatabaseFallback<T>(
  read: () => Promise<T>,
  fallback: () => T,
  context: string,
): Promise<{ value: T; unavailable: boolean }> {
  if (Date.now() < retryAfter) return { value: fallback(), unavailable: true };
  try {
    const value = await read();
    retryAfter = 0;
    return { value, unavailable: false };
  } catch (error) {
    if (!isDatabaseUnavailable(error)) {
      console.error(`${context} database read failed with an unrecognized error.`, {
        errorType: error instanceof Error ? error.constructor.name : typeof error,
        message: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
    retryAfter = Date.now() + retryDelayMs;
    console.error(`${context} could not be loaded from PostgreSQL; using local content.`);
    return { value: fallback(), unavailable: true };
  }
}
