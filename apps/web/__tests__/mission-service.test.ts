/**
 * mission-service.test.ts
 *
 * Tests unitarios para getMissionPeriodKey.
 * No requieren Prisma ni sesion: logica pura de calculo de periodos.
 */
import { describe, it, expect } from "vitest";
import { getMissionPeriodKey } from "../services/gamification/mission-service";

describe("getMissionPeriodKey", () => {
  it("retorna la fecha ISO de hoy para misiones DAILY", () => {
    const today = new Date("2026-10-25T12:00:00Z");
    const key = getMissionPeriodKey("DAILY", today);
    expect(key).toBe("2026-10-25");
  });

  it("retorna 'special' para misiones SPECIAL", () => {
    const key = getMissionPeriodKey("SPECIAL", new Date());
    expect(key).toBe("special");
  });

  it("retorna el lunes de la semana para misiones WEEKLY (sabado)", () => {
    // 2026-10-24 es sabado: el lunes de esa semana es 2026-10-19
    const saturday = new Date("2026-10-24T12:00:00Z");
    const key = getMissionPeriodKey("WEEKLY", saturday);
    expect(key).toBe("2026-10-19");
  });

  it("retorna el lunes correcto para misiones WEEKLY (domingo)", () => {
    // 2026-10-25 es domingo: el lunes de esa semana es 2026-10-19
    const sunday = new Date("2026-10-25T12:00:00Z");
    const key = getMissionPeriodKey("WEEKLY", sunday);
    expect(key).toBe("2026-10-19");
  });

  it("retorna el mismo lunes para misiones WEEKLY (lunes)", () => {
    // 2026-10-19 es lunes
    const monday = new Date("2026-10-19T12:00:00Z");
    const key = getMissionPeriodKey("WEEKLY", monday);
    expect(key).toBe("2026-10-19");
  });
});
