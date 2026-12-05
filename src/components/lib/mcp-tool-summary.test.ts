import { describe, expect, it } from "vitest";
import { getMcpCompactSummary, hasMcpRenderer } from "./mcp-tool-summary";

describe("mcp-tool-summary", () => {
  it("detects specialized MCP renderers across SDK and ACP naming", () => {
    expect(hasMcpRenderer("mcp__Atlassian__getJiraIssue")).toBe(true);
    expect(hasMcpRenderer("Tool: Atlassian/searchConfluenceUsingCql")).toBe(true);
    expect(hasMcpRenderer("mcp__Context7__query-docs")).toBe(true);
    expect(hasMcpRenderer("mcp__harnss_cua__click")).toBe(true);
    expect(hasMcpRenderer("mcp__custom__unknownTool")).toBe(false);
  });

  it("extracts compact summaries without importing MCP view renderers", () => {
    expect(getMcpCompactSummary("mcp__Atlassian__getJiraIssue", { issueIdOrKey: "PROJ-42" })).toBe("PROJ-42");
    expect(getMcpCompactSummary("mcp__Context7__query-docs", { query: "useSyncExternalStore" })).toBe("useSyncExternalStore");
    expect(getMcpCompactSummary("mcp__harnss_cua__click", { title: "Click Submit" })).toBe("Click Submit");
  });
});
