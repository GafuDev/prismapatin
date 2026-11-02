/**
 * ranking/page.tsx — Server fetches, RankingList renders with stagger animations.
 */
import { getTenantRanking } from "../../actions/ranking-actions";
import RankingList from "./RankingList";

export const dynamic = "force-dynamic";

export default async function RankingPage() {
  const result = await getTenantRanking();
  return <RankingList result={result} />;
}
