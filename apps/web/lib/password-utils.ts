/**
 * password-utils.ts — Utilidades para generación y validación de contraseñas.
 */

// Genera una contraseña temporal segura (8 caracteres: alfanuméricos + al menos 1 símbolo)
export function generateTempPassword(): string {
  const letters = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
  const numbers = "23456789";
  const symbols = "!@#$%&*";

  let password = "";
  password += letters.charAt(Math.floor(Math.random() * letters.length));
  password += letters.charAt(Math.floor(Math.random() * letters.length));
  password += numbers.charAt(Math.floor(Math.random() * numbers.length));
  password += symbols.charAt(Math.floor(Math.random() * symbols.length));

  const allChars = letters + numbers + symbols;
  for (let i = 0; i < 4; i++) {
    password += allChars.charAt(Math.floor(Math.random() * allChars.length));
  }

  // Mezclamos los caracteres aleatoriamente
  return password
    .split("")
    .sort(() => Math.random() - 0.5)
    .join("");
}

// Valida complejidad mínima: ≥ 8 caracteres, al menos 1 mayúscula y 1 número
export function validatePasswordComplexity(password: string): {
  valid: boolean;
  message?: string;
} {
  if (password.length < 8) {
    return { valid: false, message: "La contraseña debe tener al menos 8 caracteres." };
  }
  if (!/[A-Z]/.test(password)) {
    return { valid: false, message: "Debe contener al menos una letra mayúscula." };
  }
  if (!/[0-9]/.test(password)) {
    return { valid: false, message: "Debe contener al menos un número." };
  }
  return { valid: true };
}

