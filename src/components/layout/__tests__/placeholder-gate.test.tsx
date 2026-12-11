import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { placeholderCopy } from "@/config/placeholders";
import type { PlaceholderBlock } from "@/types";
import { PlaceholderGate } from "../placeholder-gate";

const block = (placeholder: boolean): PlaceholderBlock<string> => ({
  placeholder,
  items: ["Primeiro item"],
});

const renderGate = (placeholder: boolean) =>
  render(
    <PlaceholderGate block={block(placeholder)}>
      {(items) => (
        <ul>
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}
    </PlaceholderGate>
  );

afterEach(() => vi.unstubAllEnvs());

describe("PlaceholderGate", () => {
  it("renders nothing for an example block without the flag", () => {
    const { container } = renderGate(true);
    expect(container).toBeEmptyDOMElement();
  });

  it("frames an example block with a visible bar when the flag is on", () => {
    vi.stubEnv("NEXT_PUBLIC_SHOW_PLACEHOLDERS", "true");
    const { container } = renderGate(true);
    expect(container.querySelector('[data-placeholder="true"]')).not.toBeNull();
    expect(screen.getByText(placeholderCopy.bar)).toBeVisible();
    expect(screen.getByText("Primeiro item")).toBeInTheDocument();
  });

  it("renders a real block as is", () => {
    const { container } = renderGate(false);
    expect(container.querySelector("[data-placeholder]")).toBeNull();
    expect(screen.getByText("Primeiro item")).toBeInTheDocument();
  });
});
