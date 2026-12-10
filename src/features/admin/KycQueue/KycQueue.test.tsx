import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const { rpc } = vi.hoisted(() => ({ rpc: vi.fn() }));

vi.mock("@/lib/supabase", () => ({
  requireSupabase: () => ({ rpc }),
}));

import KycQueue from "./KycQueue";

describe("KycQueue", () => {
  it("renders the real queue surface and preserves the page shell contract", async () => {
    rpc.mockImplementation((name: string) =>
      Promise.resolve({
        data:
          name === "get_admin_kyc_queue"
            ? [
                {
                  id: "kyc-1",
                  user_id: "user-1",
                  email: "creator@example.com",
                  handle: "creator",
                  status: "pending",
                  provider: "manual",
                  provider_ref: null,
                  doc_path: "documents/id.jpg",
                  selfie_path: "documents/selfie.jpg",
                  reason: null,
                  created_at: "2026-12-01T00:00:00.000Z",
                  reviewed_at: null,
                },
              ]
            : [{ week_start: "2026-12-07T00:00:00.000Z", count: 3 }],
        error: null,
      }),
    );

    render(<KycQueue />);

    expect(await screen.findByRole("heading", { level: 1 })).toBeInTheDocument();
    expect(screen.getByText(/volume manual/i)).toBeInTheDocument();
    expect(await screen.findByText("creator@example.com")).toBeInTheDocument();
    expect(await screen.findByRole("cell", { name: "3" })).toBeInTheDocument();
    expect(screen.queryByTestId("page-shell-empty")).not.toBeInTheDocument();
    expect(rpc).toHaveBeenCalledWith("get_admin_kyc_queue", { _limit: 100 });
    expect(rpc).toHaveBeenCalledWith("kyc_manual_queue_weekly_volume_guarded");
  });
});
