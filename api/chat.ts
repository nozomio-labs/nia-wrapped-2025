import { generateText, tool, stepCountIs } from "ai";
import { createAnthropic } from "@ai-sdk/anthropic";
import { z } from "zod";

// Vercel Pro max duration (5 minutes) - requires Pro plan
export const maxDuration = 300;

const NIA_API_BASE = "https://apigcp.trynia.ai/v2";
const NIA_API_KEY = process.env.NIA_API_KEY;
const NIA_DOCS_ID = process.env.NIA_DOCS_ID;
const NIA_CODEBASE_ID = process.env.NIA_CODEBASE_ID;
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

// Helper for Nia API calls
async function niaFetch(endpoint: string, options: RequestInit = {}): Promise<Response> {
  if (!NIA_API_KEY) throw new Error("NIA_API_KEY not configured");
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

const searchDocs = tool({
  description: "Search Kaplay documentation using semantic search.",
  inputSchema: z.object({
    query: z.string().describe("The search query"),
  }),
  execute: async ({ query }) => {
    if (!NIA_DOCS_ID) throw new Error("NIA_DOCS_ID not configured");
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
    if (!response.ok) throw new Error(`API error: ${await response.text()}`);
    return response.json();
  },
});

const searchCode = tool({
  description: "Search Kaplay source code using semantic search.",
  inputSchema: z.object({
    query: z.string().describe("The search query"),
  }),
  execute: async ({ query }) => {
    if (!NIA_CODEBASE_ID) throw new Error("NIA_CODEBASE_ID not configured");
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
    if (!response.ok) throw new Error(`API error: ${await response.text()}`);
    return response.json();
  },
});

const browseDocs = tool({
  description: "Get the complete tree structure of Kaplay documentation.",
  inputSchema: z.object({}),
  execute: async () => {
    if (!NIA_DOCS_ID) throw new Error("NIA_DOCS_ID not configured");
    const response = await niaFetch(`/data-sources/${NIA_DOCS_ID}/tree`);
    if (!response.ok) throw new Error(`API error: ${await response.text()}`);
    const data = await response.json();
    return { tree: data.tree_string, pageCount: data.page_count, baseUrl: data.base_url };
  },
});

const listDocsDirectory = tool({
  description: "List documentation pages in a specific path.",
  inputSchema: z.object({
    path: z.string().default("/").describe("Virtual path to list"),
  }),
  execute: async ({ path }) => {
    if (!NIA_DOCS_ID) throw new Error("NIA_DOCS_ID not configured");
    const params = new URLSearchParams({ path });
    const response = await niaFetch(`/data-sources/${NIA_DOCS_ID}/ls?${params}`);
    if (!response.ok) throw new Error(`API error: ${await response.text()}`);
    return response.json();
  },
});

const readDocPage = tool({
  description: "Read the full content of a documentation page.",
  inputSchema: z.object({
    path: z.string().describe("Virtual path to the page"),
  }),
  execute: async ({ path }) => {
    if (!NIA_DOCS_ID) throw new Error("NIA_DOCS_ID not configured");
    const params = new URLSearchParams({ path });
    const response = await niaFetch(`/data-sources/${NIA_DOCS_ID}/read?${params}`);
    if (!response.ok) throw new Error(`API error: ${await response.text()}`);
    return response.json();
  },
});

const grepDocs = tool({
  description: "Search documentation using regex pattern.",
  inputSchema: z.object({
    pattern: z.string().describe("Regex pattern"),
    path: z.string().default("/").describe("Path prefix"),
  }),
  execute: async ({ pattern, path }) => {
    if (!NIA_DOCS_ID) throw new Error("NIA_DOCS_ID not configured");
    const response = await niaFetch(`/data-sources/${NIA_DOCS_ID}/grep`, {
      method: "POST",
      body: JSON.stringify({ pattern, path, context_lines: 3, max_total_matches: 50 }),
    });
    if (!response.ok) throw new Error(`API error: ${await response.text()}`);
    return response.json();
  },
});

const grepCode = tool({
  description: "Search code using regex pattern.",
  inputSchema: z.object({
    pattern: z.string().describe("Regex pattern"),
    path: z.string().default("").describe("Path prefix"),
  }),
  execute: async ({ pattern, path }) => {
    if (!NIA_CODEBASE_ID) throw new Error("NIA_CODEBASE_ID not configured");
    const response = await niaFetch(`/repositories/${NIA_CODEBASE_ID}/grep`, {
      method: "POST",
      body: JSON.stringify({ pattern, path, context_lines: 3, max_total_matches: 50 }),
    });
    if (!response.ok) throw new Error(`API error: ${await response.text()}`);
    return response.json();
  },
});

const getSourceContent = tool({
  description: "Retrieve full content of a source file.",
  inputSchema: z.object({
    sourceType: z.enum(["repository", "documentation"]),
    sourceIdentifier: z.string(),
  }),
  execute: async ({ sourceType, sourceIdentifier }) => {
    const response = await niaFetch("/sources/content", {
      method: "POST",
      body: JSON.stringify({ source_type: sourceType, source_identifier: sourceIdentifier }),
    });
    if (!response.ok) throw new Error(`API error: ${await response.text()}`);
    return response.json();
  },
});

const webSearch = tool({
  description: "Search the web for external information.",
  inputSchema: z.object({
    query: z.string(),
    numResults: z.number().min(1).max(10).default(5),
  }),
  execute: async ({ query, numResults }) => {
    const response = await niaFetch("/web-search", {
      method: "POST",
      body: JSON.stringify({ query, num_results: numResults }),
    });
    if (!response.ok) throw new Error(`API error: ${await response.text()}`);
    return response.json();
  },
});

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

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export async function POST(req: Request) {
  try {
    const { messages } = await req.json() as { messages: ChatMessage[] };

    if (!messages || !Array.isArray(messages)) {
      return new Response(JSON.stringify({ error: "Messages array required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    if (!ANTHROPIC_API_KEY) {
      return new Response(JSON.stringify({ error: "ANTHROPIC_API_KEY not configured" }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }

    const toolCallLog: string[] = [];
    const anthropic = createAnthropic({ apiKey: ANTHROPIC_API_KEY });

    const result = await generateText({
      model: anthropic("claude-sonnet-4-20250514"),
      system: KAPLAY_AGENT_SYSTEM_PROMPT,
      messages: messages.map(m => ({ role: m.role, content: m.content })),
      tools: kaplayTools,
      stopWhen: stepCountIs(10),
      onStepFinish: ({ toolCalls }) => {
        if (toolCalls?.length) {
          for (const tc of toolCalls) {
            // @ts-expect-error - args exists on tool calls
            toolCallLog.push(`${tc.toolName}(${JSON.stringify(tc.args || {})})`);
          }
        }
      },
    });

    return new Response(
      JSON.stringify({
        response: result.text,
        toolCalls: toolCallLog,
        mode: "agent",
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Chat API error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}

