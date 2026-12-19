import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";

import { projects, projectSections } from "~/data/projects";
import Projects from "./projects";

// Reveal animations watch the viewport; jsdom has no IntersectionObserver.
vi.stubGlobal(
  "IntersectionObserver",
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
);

describe("Lab project list", () => {
  it("links Soapbox from the Lab to its detail page", () => {
    render(
      <MemoryRouter>
        <Projects />
      </MemoryRouter>,
    );

    const row = screen.getByTestId("lab-project-soapbox");
    expect(row).toHaveAttribute("href", "/projects/soapbox");
    expect(row.textContent).toContain("Soapbox");
  });

  it("sends Soapbox's live-project link to the published site", () => {
    const soapbox = projects.find((project) => project.slug === "soapbox");
    expect(soapbox?.url).toBe("https://charlesponti.github.io/soapbox/");
    expect(soapbox?.github).toBe("https://github.com/charlesponti/soapbox");
    expect(
      projectSections.some((section) =>
        section.projects.some((project) => project.slug === "soapbox"),
      ),
    ).toBe(true);
  });
});
