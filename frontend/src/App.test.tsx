import { afterEach, it, vi, expect } from "vitest";
import {
  cleanup,
  render,
  screen,
  fireEvent,
  waitFor,
} from "@testing-library/react";
import App from "./App";
import { request } from "./api";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
const item = {
  id: "123",
  story: "Customer login",
  criteria: "Login succeeds",
  created: "2026-12-12",
  source: "AI",
  cases: [
    {
      title: "Log in",
      kind: "Positive",
      steps: ["Click"],
      expected: "Success",
      suite: "Smoke",
    },
  ],
  script: "test.fixme()",
};
const click = async (name: string) =>
  fireEvent.click(await screen.findByRole("button", { name }));
it("edits, generates, filters, exports and restores", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) =>
      Response.json(url.includes("?") ? [item] : item),
    ),
  );
  render(<App />);
  await screen.findByText("AI");
  fireEvent.change(screen.getByLabelText(/User story/), {
    target: { value: "A customer" },
  });
  fireEvent.change(screen.getByLabelText(/Acceptance criteria/), {
    target: { value: "Success" },
  });
  await click("Try example");
  await click("Generate test cases");
  await screen.findByText("Log in");
  await click("Sanity");
  expect(screen.queryByText("Log in")).toBeNull();
  await click("Smoke");
  await click("Playwright");
  await screen.findByText("test.fixme()");
  expect(screen.getByText("Excel").getAttribute("href")).toContain(
    "123/export/xlsx",
  );
  await click("Test cases");
  await click("Clear inputs");
  await click("History");
  await click("Close");
  await click("History");
  fireEvent.click(await screen.findByText("Customer login"));
  await screen.findByDisplayValue("Customer login");
});
it("shows empty history and provider errors", async () => {
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockRejectedValueOnce(new Error())
      .mockResolvedValueOnce(Response.json([]))
      .mockResolvedValueOnce(
        Response.json({ detail: "AI unavailable" }, { status: 502 }),
      )
      .mockResolvedValueOnce(Response.json({}, { status: 422 })),
  );
  render(<App />);
  await screen.findByText("Offline");
  await click("History");
  await screen.findByText("No saved generations yet.");
  await click("Close");
  await click("Try example");
  await click("Generate test cases");
  await waitFor(() =>
    expect(screen.getByRole("alert").textContent).toContain("AI unavailable"),
  );
  await expect(request("/")).rejects.toThrow("Check your story");
});
