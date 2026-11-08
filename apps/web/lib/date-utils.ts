/**
 * date-utils.ts — Utilidades puras de fecha.
 * Vive fuera de member-actions.ts porque ese archivo usa "use server"
 * y no permite funciones síncronas exportadas.
 */

/**
 * Calcula la edad en base a la fecha de nacimiento.
 * Retorna la edad en años cumplidos.
 */
export function calculateAge(birthDate: Date): number {
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
}