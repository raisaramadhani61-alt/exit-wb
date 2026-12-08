import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it.each([
    ["/activity", "/_investor/activity"],
    ["/requests", "/_investor/requests/"],
    ["/requests/rq-01", "/_investor/requests/$requestId"],
    ["/negotiations", "/_investor/negotiations/"],
    ["/negotiations/ng-01", "/_investor/negotiations/$negotiationId"],
    ["/exit-ops/kyc", "/exit-ops/kyc"],
  ])("matches %s to its investor page", (path, id) => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes(path).at(-1)?.routeId).toBe(id);
  });

  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });
});
