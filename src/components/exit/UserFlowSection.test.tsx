import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { UserFlowSection } from "./UserFlowSection";

afterEach(cleanup);

describe("User flow accordion", () => {
  it("starts with only the first flow expanded", () => {
    render(<UserFlowSection />);
    const triggers = screen.getAllByRole("button");
    expect(triggers).toHaveLength(8);
    for (const [index, trigger] of triggers.entries()) {
      expect(trigger).toHaveAttribute("aria-expanded", index === 0 ? "true" : "false");
    }
  });

  it("can independently open and close a branching flow", () => {
    render(<UserFlowSection />);
    const first = screen.getByRole("button", { name: /UF 1/ });
    const second = screen.getByRole("button", { name: /UF 2/ });
    fireEvent.click(second);
    expect(second).toHaveAttribute("aria-expanded", "true");
    expect(first).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(second);
    expect(second).toHaveAttribute("aria-expanded", "false");
  });
});
