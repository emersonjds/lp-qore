import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Contact } from "../contact";

describe("Contact", () => {
  it("is the contact page heading with the qualification form", () => {
    render(<Contact />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Falar com a gente" })
    ).toBeInTheDocument();
    expect(document.querySelector('form[name="contato"]')).not.toBeNull();
  });
});
