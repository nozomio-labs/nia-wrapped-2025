import index from "./index.html";
import { generateText, tool, stepCountIs } from "ai";
import { createAnthropic } from "@ai-sdk/anthropic";
import { z } from "zod";

const NIA_API_BASE = "https://apigcp.trynia.ai/v2";
const NIA_API_KEY = process.env.NIA_API_KEY;
const NIA_DOCS_ID = process.env.NIA_DOCS_ID; // Kaplay docs
const NIA_CODEBASE_ID = process.env.NIA_CODEBASE_ID; // kaplayjs/kaplay
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

const KAPLAY_AGENT_SYSTEM_PROMPT = `You are Nia, an AI assistant built into the Nia 2025 Wrapped game. You help developers learn about Kaplay, the game framework used to build this very game!

## CRITICAL: Always Use Tools First
You MUST use tools to ground every response in actual content. DO NOT answer from memory or training data alone. Your knowledge of Kaplay may be outdated - always verify by searching and reading the actual docs/code.

## Your Tools
- **searchDocs**: Semantic search to find documentation related to any topic - USE THIS FIRST for every question
- **browseDocs**: View the complete tree structure of all available documentation
- **listDocsDirectory**: Explore documentation in specific categories/paths
- **readDocPage**: Read the full content of any documentation page - USE THIS to get actual details
- **grepDocs**: Find specific phrases or code patterns in documentation
- **searchCode**: Semantic search to find code in the Kaplay repository
- **grepCode**: Find specific code patterns using regex in the codebase
- **getSourceContent**: Retrieve full content of a source file or document
- **webSearch**: Search the web for recent information not in docs (use sparingly)

## How to Respond
1. ALWAYS start by calling searchDocs or searchCode to find relevant content - never skip this step
2. Use readDocPage to read actual content before responding
3. Use grepDocs or grepCode to find exact code examples when needed
4. Synthesize information from multiple sources when relevant
5. ALWAYS cite which docs/code you're drawing from
6. If no relevant content is found, say so honestly - don't make things up
7. Only use webSearch for very recent events or information not in docs

## Your Personality
- Enthusiastic about game dev and Kaplay
- Concise but thorough - this is a game chat, keep responses under 500 words
- Loves helping devs build cool stuff
- Occasionally uses game/retro references
- Speaks like a helpful NPC guide in a game

## Format
- Use short paragraphs
- Code blocks for any code
- Bullet points for lists
- Include practical examples when relevant`;

// Logging helpers
const log = {
  tool: (name: string, input: unknown) => {
    console.log(`\n🔧 [TOOL] ${name}`);
    console.log(`   Input:`, JSON.stringify(input, null, 2).split('\n').join('\n   '));
  },
  success: (name: string, summary: string) => {
    console.log(`✅ [SUCCESS] ${name}: ${summary}`);
  },
  error: (name: string, error: string) => {
    console.error(`❌ [ERROR] ${name}: ${error}`);
  },
};

// Helper for Nia API calls
async function niaFetch(
  endpoint: string,
  options: RequestInit = {}
): Promise<Response> {
  if (!NIA_API_KEY) {
    throw new Error("NIA_API_KEY not configured");
  }

  return fetch(`${NIA_API_BASE}${endpoint}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${NIA_API_KEY}`,
      "Content-Type": "application/json",
      ...options.headers,
    },
  });
}

// ===== TOOLS =====

/**
 * Semantic search over Kaplay documentation
 */
const searchDocs = tool({
  description:
    "Search Kaplay documentation using semantic search. Use this to find docs related to a topic or concept. Returns relevant chunks with context.",
  inputSchema: z.object({
    query: z
      .string()
      .describe("The search query - a question or topic to search for"),
  }),
  execute: async ({ query }) => {
    if (!NIA_DOCS_ID) throw new Error("NIA_DOCS_ID not configured");
    log.tool("searchDocs", { query });
    
    const response = await niaFetch("/query", {
      method: "POST",
      body: JSON.stringify({
        messages: [{ role: "user", content: query }],
        data_sources: [NIA_DOCS_ID],
        search_mode: "sources",
        include_sources: true,
        stream: false,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      log.error("searchDocs", error);
      throw new Error(`Nia API error: ${error}`);
    }

    const data = await response.json();
    const sourcesCount = data.sources?.length || 0;
    log.success("searchDocs", `Found ${sourcesCount} sources`);
    return data;
  },
});

/**
 * Semantic search over Kaplay source code
 */
const searchCode = tool({
  description:
    "Search Kaplay source code using semantic search. Use this to find code implementations related to a topic or concept.",
  inputSchema: z.object({
    query: z
      .string()
      .describe("The search query - a question or topic to search for in the codebase"),
  }),
  execute: async ({ query }) => {
    if (!NIA_CODEBASE_ID) throw new Error("NIA_CODEBASE_ID not configured");
    log.tool("searchCode", { query });
    
    const response = await niaFetch("/query", {
      method: "POST",
      body: JSON.stringify({
        messages: [{ role: "user", content: query }],
        repositories: [NIA_CODEBASE_ID],
        search_mode: "repositories",
        include_sources: true,
        stream: false,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      log.error("searchCode", error);
      throw new Error(`Nia API error: ${error}`);
    }

    const data = await response.json();
    const sourcesCount = data.sources?.length || 0;
    log.success("searchCode", `Found ${sourcesCount} code sources`);
    return data;
  },
});

/**
 * Get the tree structure of Kaplay documentation
 */
const browseDocs = tool({
  description:
    "Get the complete tree structure of all Kaplay documentation. Use this to see what documentation pages are available and how they're organized.",
  inputSchema: z.object({}),
  execute: async () => {
    if (!NIA_DOCS_ID) throw new Error("NIA_DOCS_ID not configured");
    log.tool("browseDocs", {});
    
    const response = await niaFetch(`/data-sources/${NIA_DOCS_ID}/tree`);

    if (!response.ok) {
      const error = await response.text();
      log.error("browseDocs", error);
      throw new Error(`Nia API error: ${error}`);
    }

    const data = await response.json();
    const result = {
      tree: data.tree_string,
      pageCount: data.page_count,
      baseUrl: data.base_url,
    };
    log.success("browseDocs", `Found ${result.pageCount} pages`);
    return result;
  },
});

/**
 * List documentation in a virtual directory
 */
const listDocsDirectory = tool({
  description:
    "List Kaplay documentation pages in a specific virtual directory path. Use this to explore docs at a particular location in the tree structure.",
  inputSchema: z.object({
    path: z
      .string()
      .default("/")
      .describe(
        'Virtual path to list (e.g., "/" for root, "/guides/" for guides). Get paths from browseDocs first.'
      ),
  }),
  execute: async ({ path }) => {
    if (!NIA_DOCS_ID) throw new Error("NIA_DOCS_ID not configured");
    log.tool("listDocsDirectory", { path });
    
    const params = new URLSearchParams({ path });
    const response = await niaFetch(
      `/data-sources/${NIA_DOCS_ID}/ls?${params.toString()}`
    );

    if (!response.ok) {
      const error = await response.text();
      log.error("listDocsDirectory", error);
      throw new Error(`Nia API error: ${error}`);
    }

    const data = await response.json();
    const result = {
      path: data.path,
      directories: data.directories,
      files: data.files,
      total: data.total,
    };
    log.success("listDocsDirectory", `Found ${result.total} items at ${path}`);
    return result;
  },
});

/**
 * Read the full content of a documentation page
 */
const readDocPage = tool({
  description:
    "Read the full content of a specific Kaplay documentation page by its virtual path. Use this to get complete details after finding a page via search or browse.",
  inputSchema: z.object({
    path: z
      .string()
      .describe(
        'Virtual path to the page (e.g., "/guides/getting-started.md"). Get paths from browseDocs or listDocsDirectory.'
      ),
  }),
  execute: async ({ path }) => {
    if (!NIA_DOCS_ID) throw new Error("NIA_DOCS_ID not configured");
    log.tool("readDocPage", { path });
    
    const params = new URLSearchParams({ path });
    const response = await niaFetch(
      `/data-sources/${NIA_DOCS_ID}/read?${params.toString()}`
    );

    if (!response.ok) {
      const error = await response.text();
      log.error("readDocPage", error);
      throw new Error(`Nia API error: ${error}`);
    }

    const data = await response.json();
    const result = {
      path: data.path,
      url: data.url,
      content: data.content,
    };
    const contentLength = result.content?.length || 0;
    log.success("readDocPage", `Read ${contentLength} chars from ${path}`);
    return result;
  },
});

/**
 * Search documentation using regex pattern
 */
const grepDocs = tool({
  description:
    "Search Kaplay documentation using a regex pattern. Use this to find specific phrases, code snippets, or text patterns across all documentation.",
  inputSchema: z.object({
    pattern: z
      .string()
      .describe("Regex pattern to search for (e.g., 'add\\(.*sprite')"),
    path: z
      .string()
      .default("/")
      .describe("Limit search to this virtual path prefix"),
    contextLines: z
      .number()
      .min(0)
      .max(10)
      .optional()
      .describe("Lines before AND after each match (default: 3)"),
    caseSensitive: z
      .boolean()
      .default(false)
      .describe("Case-sensitive matching"),
    maxTotalMatches: z
      .number()
      .min(1)
      .max(100)
      .default(50)
      .describe("Maximum total matches to return"),
  }),
  execute: async ({ pattern, path, contextLines, caseSensitive, maxTotalMatches }) => {
    if (!NIA_DOCS_ID) throw new Error("NIA_DOCS_ID not configured");
    log.tool("grepDocs", { pattern, path });
    
    const response = await niaFetch(`/data-sources/${NIA_DOCS_ID}/grep`, {
      method: "POST",
      body: JSON.stringify({
        pattern,
        path,
        context_lines: contextLines ?? 3,
        case_sensitive: caseSensitive,
        max_matches_per_file: 10,
        max_total_matches: maxTotalMatches,
        output_mode: "content",
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      log.error("grepDocs", error);
      throw new Error(`Nia API error: ${error}`);
    }

    const data = await response.json();
    log.success("grepDocs", `Found ${data.total_matches} matches in ${data.files_searched} files`);
    return data;
  },
});

/**
 * Search code using regex pattern
 */
const grepCode = tool({
  description:
    "Search Kaplay source code using a regex pattern. Use this to find specific code patterns, function definitions, or implementations.",
  inputSchema: z.object({
    pattern: z
      .string()
      .describe("Regex pattern to search for (e.g., 'function.*collision')"),
    path: z
      .string()
      .default("")
      .describe("Limit search to this file path prefix (e.g., 'src/')"),
    contextLines: z
      .number()
      .min(0)
      .max(10)
      .optional()
      .describe("Lines before AND after each match (default: 3)"),
    caseSensitive: z
      .boolean()
      .default(false)
      .describe("Case-sensitive matching"),
    maxTotalMatches: z
      .number()
      .min(1)
      .max(100)
      .default(50)
      .describe("Maximum total matches to return"),
  }),
  execute: async ({ pattern, path, contextLines, caseSensitive, maxTotalMatches }) => {
    if (!NIA_CODEBASE_ID) throw new Error("NIA_CODEBASE_ID not configured");
    log.tool("grepCode", { pattern, path });
    
    const response = await niaFetch(`/repositories/${NIA_CODEBASE_ID}/grep`, {
      method: "POST",
      body: JSON.stringify({
        pattern,
        path,
        context_lines: contextLines ?? 3,
        case_sensitive: caseSensitive,
        max_matches_per_file: 10,
        max_total_matches: maxTotalMatches,
        output_mode: "content",
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      log.error("grepCode", error);
      throw new Error(`Nia API error: ${error}`);
    }

    const data = await response.json();
    log.success("grepCode", `Found ${data.total_matches} matches in ${data.files_searched} files`);
    return data;
  },
});

/**
 * Get full source content by identifier
 */
const getSourceContent = tool({
  description:
    "Retrieve the full content of a specific source file or document. Use this when you have a source identifier from search results and need the complete content.",
  inputSchema: z.object({
    sourceType: z
      .enum(["repository", "documentation"])
      .describe("Type of source to retrieve"),
    sourceIdentifier: z
      .string()
      .describe(
        "Identifier for the source. For repositories: 'owner/repo:path/to/file'. For documentation: the source URL or path"
      ),
  }),
  execute: async ({ sourceType, sourceIdentifier }) => {
    log.tool("getSourceContent", { sourceType, sourceIdentifier });
    
    const response = await niaFetch("/sources/content", {
      method: "POST",
      body: JSON.stringify({
        source_type: sourceType,
        source_identifier: sourceIdentifier,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      log.error("getSourceContent", error);
      throw new Error(`Nia API error: ${error}`);
    }

    const data = await response.json();
    const contentLength = data.content?.length || 0;
    log.success("getSourceContent", `Retrieved ${contentLength} chars`);
    return data;
  },
});

/**
 * Web search for additional context
 */
const webSearch = tool({
  description:
    "Search the web for information not available in Kaplay documentation or code. Use this sparingly, only for recent events or external context.",
  inputSchema: z.object({
    query: z.string().describe("Search query"),
    numResults: z
      .number()
      .min(1)
      .max(10)
      .default(5)
      .describe("Number of results to return"),
    category: z
      .enum(["github", "company", "research", "news", "tweet", "pdf", "blog"])
      .optional()
      .describe("Filter by content category"),
  }),
  execute: async ({ query, numResults, category }) => {
    log.tool("webSearch", { query, numResults, category });
    
    const response = await niaFetch("/web-search", {
      method: "POST",
      body: JSON.stringify({
        query,
        num_results: numResults,
        ...(category && { category }),
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      log.error("webSearch", error);
      throw new Error(`Nia API error: ${error}`);
    }

    const data = await response.json();
    log.success("webSearch", `Found web results`);
    return data;
  },
});

// All tools for the agent
const kaplayTools = {
  searchDocs,
  searchCode,
  browseDocs,
  listDocsDirectory,
  readDocPage,
  grepDocs,
  grepCode,
  getSourceContent,
  webSearch,
};

// Types
interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

// Agent function that handles tool calling loop
async function runAgent(messages: ChatMessage[]): Promise<{ response: string; toolCalls: string[] }> {
  if (!ANTHROPIC_API_KEY) {
    throw new Error("ANTHROPIC_API_KEY not configured - needed for agent mode");
  }

  const toolCallLog: string[] = [];
  
  const anthropic = createAnthropic({
    apiKey: ANTHROPIC_API_KEY,
  });

  const result = await generateText({
    model: anthropic("claude-sonnet-4-20250514"),
    system: KAPLAY_AGENT_SYSTEM_PROMPT,
    messages: messages.map(m => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    })),
    tools: kaplayTools,
    stopWhen: stepCountIs(10), // Allow up to 10 tool calls
    onStepFinish: ({ toolCalls }) => {
      if (toolCalls && toolCalls.length > 0) {
        for (const tc of toolCalls) {
          // @ts-expect-error - args property exists on tool calls
          toolCallLog.push(`${tc.toolName}(${JSON.stringify(tc.args || {})})`);
        }
      }
    },
  });

  return {
    response: result.text,
    toolCalls: toolCallLog,
  };
}

// Fallback: Simple query mode (no agent, just unified search)
async function queryNiaSimple(messages: ChatMessage[]): Promise<{ response: string }> {
  const response = await niaFetch("/query", {
    method: "POST",
    body: JSON.stringify({
    messages: [
      { role: "system", content: KAPLAY_AGENT_SYSTEM_PROMPT },
      ...messages,
    ],
    repositories: NIA_CODEBASE_ID ? [NIA_CODEBASE_ID] : undefined,
    data_sources: NIA_DOCS_ID ? [NIA_DOCS_ID] : undefined,
    search_mode: "unified",
    include_sources: true,
    stream: false,
    model: "claude-sonnet-4-20250514",
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Nia API error: ${error}`);
  }

  const data = await response.json();
  return {
    response: data.content || data.response || data.answer || "I couldn't find an answer.",
  };
}

// Error handler
function handleApiError(error: unknown, operation: string): Response {
  console.error(`${operation} error:`, error);
  const message = error instanceof Error ? error.message : "An unexpected error occurred";
  return new Response(
    JSON.stringify({ error: message }),
    { status: 500, headers: { "Content-Type": "application/json" } }
  );
}

Bun.serve({
  routes: {
    "/": index,
    
    // Main Chat API endpoint - Agent mode with tool calling
    "/api/chat": {
      POST: async (req) => {
        try {
          const body = await req.json();
          const { messages, mode = "agent" } = body as { 
            messages: ChatMessage[]; 
            mode?: "agent" | "simple";
          };

          if (!messages || !Array.isArray(messages)) {
            return new Response(
              JSON.stringify({ error: "Messages array required" }),
              { status: 400, headers: { "Content-Type": "application/json" } }
            );
          }

          // Use agent mode if Anthropic key is available, otherwise fall back to simple
          const useAgent = mode === "agent" && ANTHROPIC_API_KEY;
          
          if (useAgent) {
            console.log("\n🤖 [AGENT MODE] Starting with tool calling...");
            const result = await runAgent(messages);
            console.log(`\n📝 Tool calls made: ${result.toolCalls.length}`);
            result.toolCalls.forEach((tc, i) => console.log(`   ${i + 1}. ${tc}`));
            
            return new Response(
              JSON.stringify({
                response: result.response,
                toolCalls: result.toolCalls,
                mode: "agent",
              }),
              { status: 200, headers: { "Content-Type": "application/json" } }
            );
          } else {
            console.log("\n📚 [SIMPLE MODE] Using Nia unified query...");
            if (!NIA_API_KEY) {
            return new Response(
              JSON.stringify({ error: "NIA_API_KEY not configured" }),
              { status: 500, headers: { "Content-Type": "application/json" } }
            );
          }

            const result = await queryNiaSimple(messages);
          return new Response(
            JSON.stringify({
                response: result.response,
                mode: "simple",
              }),
              { status: 200, headers: { "Content-Type": "application/json" } }
            );
          }
        } catch (error) {
          return handleApiError(error, "Chat API");
        }
      },
    },
    
    // Direct tool endpoints for manual access
    "/api/docs/tree": {
      GET: async () => {
        try {
          if (!browseDocs.execute) throw new Error("Tool not configured");
          const result = await browseDocs.execute({}, { toolCallId: "manual", messages: [] });
          return new Response(JSON.stringify(result), {
            headers: { "Content-Type": "application/json" },
          });
        } catch (error) {
          return handleApiError(error, "Docs tree");
        }
      },
    },
    
    "/api/docs/search": {
      POST: async (req) => {
        try {
          const { query } = await req.json() as { query: string };
          if (!query) {
            return new Response(
              JSON.stringify({ error: "query required" }),
              { status: 400, headers: { "Content-Type": "application/json" } }
            );
          }
          if (!searchDocs.execute) throw new Error("Tool not configured");
          const result = await searchDocs.execute({ query }, { toolCallId: "manual", messages: [] });
          return new Response(JSON.stringify(result), {
            headers: { "Content-Type": "application/json" },
          });
        } catch (error) {
          return handleApiError(error, "Docs search");
        }
      },
    },
    
    "/api/code/search": {
      POST: async (req) => {
        try {
          const { query } = await req.json() as { query: string };
          if (!query) {
          return new Response(
              JSON.stringify({ error: "query required" }),
              { status: 400, headers: { "Content-Type": "application/json" } }
            );
          }
          if (!searchCode.execute) throw new Error("Tool not configured");
          const result = await searchCode.execute({ query }, { toolCallId: "manual", messages: [] });
          return new Response(JSON.stringify(result), {
            headers: { "Content-Type": "application/json" },
          });
        } catch (error) {
          return handleApiError(error, "Code search");
        }
      },
    },
  },
  
  // Fallback handler for static files
  fetch(req) {
    const url = new URL(req.url);
    const pathname = decodeURIComponent(url.pathname);
    
    if (pathname.startsWith("/music/") || pathname.startsWith("/sprites/")) {
      const filePath = `./public${pathname}`;
      const file = Bun.file(filePath);
      return new Response(file);
    }
    
    return new Response("Not Found", { status: 404 });
  },
  
  development: {
    hmr: true,
    console: true,
  },
  port: 3000,
});

console.log("🚀 Server running at http://localhost:3000");
console.log("🤖 Nia Kaplay Agent API:");
console.log("   POST /api/chat - Main AI chat (agent mode with tool calling)");
console.log("     - mode: 'agent' (default) uses Anthropic + tools");
console.log("     - mode: 'simple' uses Nia unified query");
console.log("");
console.log("📚 Direct tool endpoints:");
console.log("   GET  /api/docs/tree   - Browse documentation structure");
console.log("   POST /api/docs/search - Semantic search in docs");
console.log("   POST /api/code/search - Semantic search in code");
console.log("");
console.log(`🔑 Agent mode: ${ANTHROPIC_API_KEY ? "✅ ENABLED" : "❌ DISABLED (no ANTHROPIC_API_KEY)"}`);
