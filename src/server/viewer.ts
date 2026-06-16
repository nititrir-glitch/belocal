// Resolves the current pricing Viewer. For now everyone is the public (RETAIL)
// viewer; when the agent portal + auth land this reads the session and returns
// an approved-agent viewer so NET pricing applies. Pages already call this, so
// no page changes are needed when auth is wired in.
import "server-only";
import { PUBLIC_VIEWER, type Viewer } from "@/server/pricing/resolvePrice";

export async function getViewer(): Promise<Viewer> {
  return PUBLIC_VIEWER;
}
