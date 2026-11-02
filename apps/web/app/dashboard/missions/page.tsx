/**
 * missions/page.tsx
 *
 * Split Server → Client para habilitar animaciones de entrada y
 * microinteracción de "misión completada" sin romper Server Actions.
 */
import { getMyMissions } from "../../actions/mission-actions";
import MissionsClient from "./MissionsClient";

export const dynamic = "force-dynamic";

export default async function MissionsPage() {
  const result = await getMyMissions();

  if (!result.success || !result.data) {
    return (
      <p className="text-main-gray font-bold">
        No hay un perfil de patinadora vinculado.
      </p>
    );
  }

  return <MissionsClient missions={result.data} />;
}
