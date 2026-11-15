/**
 * apps/web/__tests__/coppa-compliance.test.ts
 *
 * Suite de pruebas unitarias e integración para cumplimiento COPPA (Fase 4):
 * 1. Menor de 14 años sin tutor es rechazado.
 * 2. Token de un solo uso es verificado y transiciona a VERIFIED.
 * 3. Revocación de consentimiento pasa a REVOKED y desactiva permisos.
 * 4. Backfill marca a todos los miembros PENDING históricos como VERIFIED.
 * 5. Tokens expirados (> 7 días) son rechazados con TOKEN_EXPIRED.
 * 6. Purga elimina miembros PENDING que superen el límite de 30 días.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  createMember,
  verifyGuardianConsentAction,
  revokeGuardianConsentAction
} from "../app/actions/member-actions";
import { backfillGuardianConsent } from "../../../scripts/backfill-guardian-consent";
import { purgeUnverifiedMembers } from "../../../scripts/purge-unverified-members";
import { prisma, type Member } from "@repo/db";

// Mocks para aislamiento de dependencias
vi.mock("@repo/db", () => ({
  prisma: {
    member: {
      create: vi.fn(),
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
      updateMany: vi.fn(),
      deleteMany: vi.fn()
    }
  }
}));

vi.mock("next-auth", () => ({
  getServerSession: vi.fn().mockResolvedValue({
    user: { id: "user-admin", role: "ADMIN", tenantId: "tenant-1" }
  })
}));

vi.mock("@repo/auth", () => ({
  authOptions: {}
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn()
}));

vi.mock("../lib/plan-guard", () => ({
  canCreateMember: vi.fn().mockResolvedValue({ allowed: true }),
}));

vi.mock("@repo/logger", () => ({
  logger: {
    info: vi.fn(),
    error: vi.fn(),
    warn: vi.fn(),
    debug: vi.fn()
  },
  withActionLogging: (_name: string, fn: (...args: unknown[]) => unknown) => fn,
}));

vi.mock("../../lib/email", () => ({
  sendGuardianConsentEmail: vi.fn().mockResolvedValue({ ok: true }),
  sendStreakReminderEmail: vi.fn().mockResolvedValue({ ok: true }),
}));

describe("Fase 4 — COPPA, Consentimiento & Retención", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("1. rechaza registro de menor sin correo de tutor", async () => {
    const formData = new FormData();
    formData.append("firstName", "Lucia");
    formData.append("lastName", "Perez");
    formData.append("birthDate", "2018-05-10");

    const result = await createMember({}, formData);

    expect(result.errors?.guardianEmail).toBeDefined();
    expect(result.errors?.guardianEmail?.[0]).toContain("El correo del tutor es obligatorio");
    expect(prisma.member.create).not.toHaveBeenCalled();
  });

  it("2. verifica token de consentimiento y cambia estado a VERIFIED", async () => {
    const token = "valid-token";
    const member = { id: "m1", consentToken: token, consentStatus: "PENDING", createdAt: new Date() } as unknown as Member;
    vi.mocked(prisma.member.findUnique).mockResolvedValue(member);
    vi.mocked(prisma.member.update).mockResolvedValue({ ...member, consentStatus: "VERIFIED" });

    const result = await verifyGuardianConsentAction(token);

    expect(result.success).toBe(true);
    expect(result.data?.memberId).toBe("m1");
    expect(prisma.member.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "m1" },
        data: expect.objectContaining({ guardianConsent: true, consentStatus: "VERIFIED", consentToken: null })
      })
    );
  });

  it("3. revocación de consentimiento cambia estado a REVOKED", async () => {
    const member = { id: "m1", tenantId: "tenant-1", consentStatus: "VERIFIED" } as unknown as Member;
    vi.mocked(prisma.member.findFirst).mockResolvedValue(member);
    vi.mocked(prisma.member.update).mockResolvedValue({ ...member, consentStatus: "REVOKED" });

    const result = await revokeGuardianConsentAction("m1");

    expect(result.success).toBe(true);
    expect(prisma.member.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "m1" },
        data: expect.objectContaining({ guardianConsent: false, consentStatus: "REVOKED", consentDate: null })
      })
    );
  });

  it("4. script backfill actualiza miembros PENDING a VERIFIED", async () => {
    vi.mocked(prisma.member.updateMany).mockResolvedValue({ count: 15 });

    const result = await backfillGuardianConsent();

    expect(result.count).toBe(15);
    expect(prisma.member.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { consentStatus: "PENDING" },
        data: expect.objectContaining({ guardianConsent: true, consentStatus: "VERIFIED", consentToken: null })
      })
    );
  });

  it("5. token expirado (> 7 días) rechaza verificación con TOKEN_EXPIRED", async () => {
    const token = "expired-token";
    const eightDaysAgo = new Date(Date.now() - 8 * 24 * 60 * 60 * 1000);
    const expiredMember = { id: "m2", consentToken: token, consentStatus: "PENDING", createdAt: eightDaysAgo } as unknown as Member;
    vi.mocked(prisma.member.findUnique).mockResolvedValue(expiredMember);

    const result = await verifyGuardianConsentAction(token);

    expect(result.success).toBe(false);
    expect(result.error).toBe("TOKEN_EXPIRED");
    expect(prisma.member.update).not.toHaveBeenCalled();
  });

  it("6. script purge elimina miembros PENDING inactivos por más de 30 días", async () => {
    vi.mocked(prisma.member.deleteMany).mockResolvedValue({ count: 4 });

    const result = await purgeUnverifiedMembers(30);

    expect(result.count).toBe(4);
    expect(prisma.member.deleteMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ consentStatus: "PENDING" })
      })
    );
  });
});

