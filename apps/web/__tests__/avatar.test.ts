/**
 * avatar.test.ts — Pruebas unitarias para utilidades y almacenamiento de avatar.
 */
import { describe, it, expect } from "vitest";
import sharp from "sharp";
import fs from "fs";
import path from "path";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { processAvatar } from "../lib/image-utils";
import { saveAvatar, deleteAvatar, getUploadDir } from "../lib/avatar-storage";
import Avatar from "../components/ui/Avatar";

describe("Avatar Suite — Procesamiento, Almacenamiento y Renderizado", () => {
  it("1. processAvatar rechaza un buffer mayor a 2MB", async () => {
    const hugeBuffer = Buffer.alloc(2.5 * 1024 * 1024);
    const result = await processAvatar(hugeBuffer);
    expect(result).toBeNull();
  });

  it("2. processAvatar retorna WebP válido con encabezados RIFF y WEBP", async () => {
    const validPng = await sharp({
      create: {
        width: 16,
        height: 16,
        channels: 4,
        background: { r: 244, g: 114, b: 182, alpha: 1 },
      },
    })
      .png()
      .toBuffer();

    const webpBuffer = await processAvatar(validPng);
    expect(webpBuffer).not.toBeNull();
    expect(webpBuffer!.toString("ascii", 0, 4)).toBe("RIFF");
    expect(webpBuffer!.toString("ascii", 8, 12)).toBe("WEBP");
  });

  it("3. processAvatar retorna null ante un buffer no-imagen", async () => {
    const corruptBuffer = Buffer.from("este texto no es una imagen valida");
    const result = await processAvatar(corruptBuffer);
    expect(result).toBeNull();
  });

  it("4. Componente Avatar renderiza imagen si src existe e iniciales si es null", () => {
    const htmlWithImage = renderToStaticMarkup(
      React.createElement(Avatar, {
        src: "/uploads/avatars/t1/m1.webp",
        name: "Clara Luna",
        size: "lg",
      })
    );
    expect(htmlWithImage).toContain("img");
    expect(htmlWithImage).toContain("Clara Luna");

    const htmlWithoutImage = renderToStaticMarkup(
      React.createElement(Avatar, {
        src: null,
        name: "Clara Luna",
        size: "md",
      })
    );
    expect(htmlWithoutImage).not.toContain("<img");
    expect(htmlWithoutImage).toContain("CL");
  });

  it("5. saveAvatar crea el archivo en public/uploads/avatars/{tenantId}/{memberId}.webp", async () => {
    const tenantId = "test-tenant";
    const memberId = "test-member";
    const sampleBuffer = Buffer.from("dummy-webp-content");

    const url = await saveAvatar(sampleBuffer, tenantId, memberId);
    expect(url).toBe(`/uploads/avatars/${tenantId}/${memberId}.webp`);

    const dir = getUploadDir(tenantId);
    const filePath = path.join(dir, `${memberId}.webp`);
    expect(fs.existsSync(filePath)).toBe(true);
    expect(fs.readFileSync(filePath, "utf-8")).toBe("dummy-webp-content");

    // Limpieza posterior
    await deleteAvatar(tenantId, memberId);
  });

  it("6. deleteAvatar borra el archivo y no lanza error si ya no existe", async () => {
    const tenantId = "test-tenant-del";
    const memberId = "test-member-del";
    const sampleBuffer = Buffer.from("temporary-content");

    await saveAvatar(sampleBuffer, tenantId, memberId);
    const dir = getUploadDir(tenantId);
    const filePath = path.join(dir, `${memberId}.webp`);
    expect(fs.existsSync(filePath)).toBe(true);

    await deleteAvatar(tenantId, memberId);
    expect(fs.existsSync(filePath)).toBe(false);

    // Segunda llamada no debe lanzar excepción
    await expect(deleteAvatar(tenantId, memberId)).resolves.not.toThrow();
  });
});
