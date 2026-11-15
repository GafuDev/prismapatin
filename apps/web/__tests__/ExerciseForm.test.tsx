import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import ExerciseForm from "../../../packages/exercise/src/components/ExerciseForm";

describe("ExerciseForm — regresión", () => {
  it("renderiza textarea de descripción", () => {
    const html = renderToStaticMarkup(<ExerciseForm onClose={() => {}} />);
    expect(html).toContain("Descripción");
    expect(html).toContain("textarea");
  });
});