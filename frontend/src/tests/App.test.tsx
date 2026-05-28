import { screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import App from "../App";
import api from "../api/client";
import { renderWithProviders } from "./test-utils";

vi.mock("../api/client", () => ({
  default: { get: vi.fn() },
}));

test("shows API online status", async () => {
  (api.get as unknown as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
    data: { status: "ok" },
  });

  renderWithProviders(<App />);

  expect(await screen.findByText("online")).toBeInTheDocument();
});
