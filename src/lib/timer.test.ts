import { describe, expect, it } from "vitest";
import { formatarTimer } from "./timer";

describe("formatarTimer", () => {
  it("mostra horas sem limite de dígitos", () => {
    expect(formatarTimer(1_966_720)).toBe("546:18:40");
  });
  it("completa minutos e segundos com zero", () => {
    expect(formatarTimer(3605)).toBe("1:00:05");
    expect(formatarTimer(0)).toBe("0:00:00");
  });
  it("ignora frações e valores negativos", () => {
    expect(formatarTimer(59.9)).toBe("0:00:59");
    expect(formatarTimer(-3)).toBe("0:00:00");
  });
});
