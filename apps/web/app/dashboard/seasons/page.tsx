/**
 * seasons/page.tsx — Server fetches, SeasonsClient renders with stagger.
 */
import { getMySeasons } from "../../actions/season-actions";
import SeasonsClient from "./SeasonsClient";

export const dynamic = "force-dynamic";

export default async function SeasonsPage() {
  const result = await getMySeasons();
  return <SeasonsClient result={result} />;
}
