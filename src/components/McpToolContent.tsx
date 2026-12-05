import { memo } from "react";
import type { UIMessage, ToolResultImage, ToolUseResult } from "@/types";

// ── MCP renderers (extracted) ──
import { JiraIssueList, JiraIssueDetail, JiraProjectList, JiraTransitions } from "./mcp-renderers/jira";
import { ConfluenceSearchResults, ConfluenceSpaces, ConfluencePageDescendants, ConfluenceCreatedPage, ConfluenceUpdatedPage, ConfluencePageList } from "./mcp-renderers/confluence";
import { RovoSearchResults, RovoFetchResult, AtlassianResourcesList } from "./mcp-renderers/atlassian";
import { Context7LibraryList, Context7DocsResult } from "./mcp-renderers/context7";
import { ComputerUseResult } from "./mcp-renderers/computer-use";

// ── MCP tool result data extraction ──

function extractMcpData(result: ToolUseResult): unknown {
  // Prefer structuredContent (pre-parsed by MCP SDK)
  if (result.structuredContent) return result.structuredContent;

  // Try parsing content string
  if (typeof result.content === "string") {
    try {
      return JSON.parse(result.content);
    } catch {
      return null;
    }
  }

  // Array of text blocks (some MCP tools return this)
  if (Array.isArray(result.content)) {
    const text = result.content
      .filter((c) => c.type === "text")
      .map((c) => c.text)
      .join("");
    try {
      return JSON.parse(text);
    } catch {
      return null;
    }
  }

  // If the result itself looks like a plain array (tool_use_result can be array)
  if (Array.isArray(result)) {
    const items = result as Array<{ type?: string; text?: string }>;
    const text = items
      .filter((c) => c.type === "text" && c.text)
      .map((c) => c.text)
      .join("");
    try {
      return JSON.parse(text);
    } catch {
      return null;
    }
  }

  // Fallback: normalizeToolResult puts MCP text into stdout when tool_use_result is empty
  if (typeof result.stdout === "string" && result.stdout) {
    try {
      return JSON.parse(result.stdout);
    } catch {
      return null;
    }
  }

  return null;
}

/** Extract raw text content from MCP tool result (for tools that return markdown/text, not JSON) */
function extractMcpText(result: ToolUseResult): string | null {
  if (typeof result.content === "string") return result.content;
  if (Array.isArray(result.content)) {
    const text = result.content
      .filter((c) => c.type === "text")
      .map((c) => c.text)
      .join("");
    return text || null;
  }
  if (Array.isArray(result)) {
    const items = result as Array<{ type?: string; text?: string }>;
    return items.filter((c) => c.type === "text" && c.text).map((c) => c.text).join("") || null;
  }
  // Fallback: normalizeToolResult puts MCP text into stdout when tool_use_result is empty
  if (typeof result.stdout === "string" && result.stdout) return result.stdout;
  return null;
}

// ── Registry: MCP tool name → renderer ──

type McpRenderer = (props: { data: unknown; toolInput: Record<string, unknown>; rawText?: string | null; images?: ToolResultImage[] }) => React.ReactNode;

const MCP_RENDERERS: Record<string, McpRenderer> = {
  // Jira
  "mcp__Atlassian__searchJiraIssuesUsingJql": JiraIssueList,
  "mcp__Atlassian__getJiraIssue": JiraIssueDetail,
  "mcp__Atlassian__getVisibleJiraProjects": JiraProjectList,
  "mcp__Atlassian__getTransitionsForJiraIssue": JiraTransitions,
  // Confluence
  "mcp__Atlassian__searchConfluenceUsingCql": ConfluenceSearchResults,
  "mcp__Atlassian__getConfluenceSpaces": ConfluenceSpaces,
  "mcp__Atlassian__getConfluencePageDescendants": ConfluencePageDescendants,
  "mcp__Atlassian__createConfluencePage": ConfluenceCreatedPage,
  "mcp__Atlassian__updateConfluencePage": ConfluenceUpdatedPage,
  "mcp__Atlassian__getPagesInConfluenceSpace": ConfluencePageList,
  // Rovo Search
  "mcp__Atlassian__search": RovoSearchResults,
  "mcp__Atlassian__fetch": RovoFetchResult,
  // Account / resources
  "mcp__Atlassian__getAccessibleAtlassianResources": AtlassianResourcesList,
  "mcp__claude_ai_Atlassian__getAccessibleAtlassianResources": AtlassianResourcesList,
  // Context7
  "mcp__Context7__resolve-library-id": Context7LibraryList,
  "mcp__Context7__query-docs": Context7DocsResult,
};

// Wildcard patterns for partial matches
// Handles both SDK names (mcp__Atlassian__tool) and ACP names (Tool: Atlassian/tool)
const MCP_PATTERN_RENDERERS: Array<{ pattern: RegExp; renderer: McpRenderer }> = [
  { pattern: /Atlassian[/_]+searchJiraIssuesUsingJql$/, renderer: JiraIssueList },
  { pattern: /Atlassian[/_]+getJiraIssue$/, renderer: JiraIssueDetail },
  { pattern: /Atlassian[/_]+getVisibleJiraProjects$/, renderer: JiraProjectList },
  { pattern: /Atlassian[/_]+getTransitionsForJiraIssue$/, renderer: JiraTransitions },
  { pattern: /Atlassian[/_]+searchConfluenceUsingCql$/, renderer: ConfluenceSearchResults },
  { pattern: /Atlassian[/_]+getConfluenceSpaces$/, renderer: ConfluenceSpaces },
  { pattern: /Atlassian[/_]+getConfluencePageDescendants$/, renderer: ConfluencePageDescendants },
  { pattern: /Atlassian[/_]+createConfluencePage$/, renderer: ConfluenceCreatedPage },
  { pattern: /Atlassian[/_]+updateConfluencePage$/, renderer: ConfluenceUpdatedPage },
  { pattern: /Atlassian[/_]+getPagesInConfluenceSpace$/, renderer: ConfluencePageList },
  { pattern: /Atlassian[/_]+search$/, renderer: RovoSearchResults },
  { pattern: /Atlassian[/_]+fetch$/, renderer: RovoFetchResult },
  { pattern: /Atlassian[/_]+getAccessibleAtlassianResources$/, renderer: AtlassianResourcesList },
  // Context7
  { pattern: /Context7[/_]+resolve-library-id$/, renderer: Context7LibraryList },
  { pattern: /Context7[/_]+query-docs$/, renderer: Context7DocsResult },
  // Harnss Cua Driver tools, plus the legacy node_repl bridge.
  { pattern: /^mcp__(?:harnss_cua|cua-driver)__.+$/i, renderer: ComputerUseResult },
  { pattern: /(?:^|[/_])(?:harnss_cua|cua-driver)(?:[/_]|$)/i, renderer: ComputerUseResult },
  { pattern: /^mcp__(?:node_repl|cua_repl|computer-use)__js$/i, renderer: ComputerUseResult },
];

function findRenderer(toolName: string): McpRenderer | null {
  if (MCP_RENDERERS[toolName]) return MCP_RENDERERS[toolName];
  for (const { pattern, renderer } of MCP_PATTERN_RENDERERS) {
    if (pattern.test(toolName)) return renderer;
  }
  return null;
}

// ── Public API ──

export { hasMcpRenderer, getMcpCompactSummary } from "@/components/lib/mcp-tool-summary";

/** Render MCP tool result with specialized view */
export const McpToolContent = memo(function McpToolContent({ message }: { message: UIMessage }) {
  const toolName = message.toolName ?? "";
  const result = message.toolResult;
  if (!result) return null;

  const renderer = findRenderer(toolName);
  if (!renderer) return null;

  const data = extractMcpData(result);
  const rawText = extractMcpText(result);
  const images = result.images;
  if (!data && !rawText && (!images || images.length === 0)) return null;

  return (
    <div className="text-xs">
      {renderer({ data: data ?? {}, toolInput: message.toolInput ?? {}, rawText, images })}
    </div>
  );
});
