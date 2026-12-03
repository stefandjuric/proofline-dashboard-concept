import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { findings } from "./fixture";
import { filterFindings, groupFindings } from "./groupFindings";
import { ReviewDesk } from "./ReviewDesk";

afterEach(() => {
  window.history.replaceState(null, "", "/");
});

function renderDesk(search = "") {
  window.history.replaceState(null, "", search.length === 0 ? "/" : `/?${search}`);
  return render(<ReviewDesk />);
}

describe("groupFindings", () => {
  it("keeps both pool notes under one cause and preserves their ids", () => {
    const groups = groupFindings(findings);
    const pool = groups.find((group) => group.id === "pool");
    expect(pool?.findings.map((finding) => finding.id)).toEqual(["f-pool-a", "f-pool-b"]);
  });

  it("filters healthz notes without dropping an unrelated file when the query is empty", () => {
    const matched = filterFindings(findings, "healthz", "");
    expect(matched.map((finding) => finding.id)).toEqual(["f-probe-wording-a", "f-probe-wording-b"]);
    const composeOnly = filterFindings(findings, "", "docker-compose.yml");
    expect(composeOnly.every((finding) => finding.file === "docker-compose.yml")).toBe(true);
    expect(composeOnly.some((finding) => finding.id === "f-port")).toBe(true);
    expect(composeOnly.some((finding) => finding.file === "api/src/app.ts")).toBe(false);
  });
});

describe("ReviewDesk", () => {
  it("places the environment status before the first cause", () => {
    renderDesk();
    const environment = screen.getByText("Not checked");
    const firstCause = screen.getByRole("heading", {
      name: "Configuration is no longer rejected at startup",
    });
    expect(environment.compareDocumentPosition(firstCause) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("searches notes and writes the query into the url", async () => {
    const user = userEvent.setup();
    renderDesk();
    await user.type(screen.getByRole("textbox", { name: "Search notes" }), "healthz");
    expect(screen.getByRole("heading", { name: "The Compose probe does not call the route the API serves" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "The heap ceiling is larger than the container memory limit" })).not.toBeInTheDocument();
    expect(window.location.search).toContain("q=healthz");
  });

  it("gives impact controls distinct names and loads the note after activation", async () => {
    const user = userEvent.setup();
    renderDesk();
    const port = screen.getByRole("button", { name: /Impact for docker-compose.yml 24-31/ });
    const pool = screen.getByRole("button", { name: /Impact for docker-compose.yml 2-4/ });
    expect(port).not.toEqual(pool);
    expect(port).toHaveAttribute("aria-expanded", "false");
    port.focus();
    expect(port).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(port).toHaveAttribute("aria-expanded", "true");
    expect(await screen.findByText(/Set API_PORT to 3001/)).toBeInTheDocument();
    expect(screen.getByText(/Id f-port/)).toBeInTheDocument();
  });

  it("opens a note requested in the url without a click", async () => {
    renderDesk("open=f-get-orders");
    expect(await screen.findByText(/Return the array from GET \/api\/orders/)).toBeInTheDocument();
  });

  it("shows 18 findings and 9 proposed cause groups", () => {
    renderDesk();
    const summary = screen.getByRole("region", { name: "Finding summary" });
    expect(summary).toHaveTextContent("18 findings");
    expect(summary).toHaveTextContent("9 proposed cause groups");
    expect(summary).toHaveTextContent("Showing 18 of 18 findings");
  });

  it("clears the search and resets a file filter", async () => {
    const user = userEvent.setup();
    renderDesk();
    await user.type(screen.getByRole("textbox", { name: "Search notes" }), "healthz");
    await user.click(screen.getByRole("button", { name: "Clear search" }));
    expect(window.location.search).not.toContain("q=");
    expect(screen.getByRole("heading", { name: "The heap ceiling is larger than the container memory limit" })).toBeInTheDocument();

    await user.selectOptions(screen.getByRole("combobox", { name: "File" }), "docker-compose.yml");
    expect(screen.getByText(/Showing 8 of 18 findings/)).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "The order list response no longer matches the web client" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Reset filters" }));
    expect(screen.getByText(/Showing 18 of 18 findings/)).toBeInTheDocument();
    expect(window.location.search).not.toContain("file=");
  });

  it("collapses a cause group from the keyboard and records it in the url", async () => {
    const user = userEvent.setup();
    renderDesk();
    const search = screen.getByRole("textbox", { name: "Search notes" });
    await user.tab();
    expect(search).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("combobox", { name: "File" })).toHaveFocus();
    await user.tab();
    const collapse = screen.getByRole("button", {
      name: "Collapse Configuration is no longer rejected at startup",
    });
    expect(collapse).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(collapse).toHaveAttribute("aria-expanded", "false");
    expect(window.location.search).toContain("closed=validation");
    expect(screen.queryByRole("button", { name: /Impact for api\/src\/config.ts 4-9/ })).not.toBeInTheDocument();
  });

  it("copies a deep link and can hide the recommended action", async () => {
    const user = userEvent.setup();
    const writeText = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
    renderDesk();
    await user.click(screen.getByRole("button", { name: "Copy link to f-port" }));
    expect(writeText).toHaveBeenCalled();
    const copied = String(writeText.mock.calls[0][0]);
    expect(copied).toContain("open=f-port");
    expect(copied).toContain("#f-port");
    expect(screen.getByRole("link", { name: "Open f-port" })).toHaveAttribute("href", expect.stringContaining("#f-port"));

    const port = screen.getByRole("button", { name: /Impact for docker-compose.yml 24-31/ });
    await user.click(port);
    expect(await screen.findByText(/Set API_PORT to 3001/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Hide recommended action" }));
    expect(screen.queryByText(/Set API_PORT to 3001/)).not.toBeInTheDocument();
    expect(screen.getByText(/Id f-port/)).toBeInTheDocument();
  });

  it("offers a reset when no finding matches", async () => {
    const user = userEvent.setup();
    renderDesk();
    await user.type(screen.getByRole("textbox", { name: "Search notes" }), "zzzz-no-match");
    expect(screen.getByText("No findings match these filters.")).toBeInTheDocument();
    expect(screen.getByText(/Showing 0 of 18 findings/)).toBeInTheDocument();
  });
});
