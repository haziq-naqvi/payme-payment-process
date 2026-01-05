export type PaymeMode = "mock" | "demo" | "real";

export function getPaymeMode(): PaymeMode {
  const mode = process.env.PAYME_MODE as PaymeMode;
  return mode ?? "mock";
}
