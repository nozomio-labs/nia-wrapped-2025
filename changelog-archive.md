
Hi all,


I’m excited to announce that Nia MCP v0 is now live! Here’s a quick look at what you can do today:

Bulk-Index Any Repository or Doc Site

• Index dozens of GitHub repos or entire documentation sites in one simple MCP call

• Keep your context store up to date effortlessly


Deep-Research Agent

• Research any topic on software engineering, and get the most comprehensive analysis in a structured output.

• Seamlessly feed the results back into Nia for future queries


Plug-and-Play Integrations

• Works out of the box with Cursor, VS Code, JetBrains—or any MCP-compatible IDE

• No more juggling tabs or manual copy-paste



Lightning-Fast Setup:

pip install nia-mcp-server
{
  "mcpServers": {
    "nia": {
      "command": "uvx",
      "args": ["nia-mcp-server"],
      "env": {
        "NIA_API_KEY": "YOUR_API_KEY",
        "NIA_API_URL": "https://apigcp.trynia.ai/"
      }
    }
  }
}

Drop your API key and URL into mcs.json

Thanks for your support—let me know what context your agent still misses! Btw check out the launch video on X or LinkedIn (would appreciate like, comment, and repost):

https://www.linkedin.com/in/arlan-rakhmetzhanov/
https://x.com/arlanrakh

Best,
Arlan Rakhmetzhanov
Founder & CEO, Nozomio
Arlan (@arlanrakh) on X
hs junior dropout, founder @nozomioai (YC S25) | research stanford | forbes 30u30 | anime, cooking, running — e/acc

X
arlan (founder)

 — 7/4/25, 2:29 PM
added /overview page to check indexed docs / repos when using MCP 

if you haven't tried Nia MCP, here is a good link to get started: https://docs.trynia.ai/integrations/nia-mcp
Image
Nia AI Documentation
Nia Context MCP - Nia AI Documentation
Supercharge Cursor, Cline, Windsurf, and other AI coding assistants with codebase understanding and documentation search
Nia Context MCP - Nia AI Documentation
arlan (founder)

 — 7/6/25, 12:34 AM
Ran internal evaluations using the Skyvern open source codebase to measure the accuracy of cursor agent with and without Nia Knowledge MCP (codebase search tool)

Baseline:
Cursor Agent powered by Claude-Sonnet-4-MAX scored 66% accuracy across a set of realistic, grounded developer questions.
With context injection via Nia, accuracy increased to 93%.

--

The synthetic data was generated using OpenAI's deep research, with the Skyvern open-source repository as the sole primary source.

Everything was double-checked to avoid any errors.

https://github.com/Skyvern-AI/skyvern 
Image
GitHub
GitHub - Skyvern-AI/skyvern: Automate browser-based workflows with ...
Automate browser-based workflows with LLMs and Computer Vision - Skyvern-AI/skyvern
GitHub - Skyvern-AI/skyvern: Automate browser-based workflows with ...
arlan (founder)

 — 7/6/25, 12:55 PM
@here

Jul 6, 2025 

Improved vector db retrieval, speed, and consistency
Fixed API key creation and deletion
Increased the crawl limit for docs indexing from 100 pages to 1000. enjoy<3
Finally updated Discord invite
arlan (founder)

 — 7/6/25, 7:37 PM
also added live tracking for active / completed jobs 

when I start indexing or scraping in cursor, it is easier to just go to app.trynia.ai to check live status instead of calling check_status tool.
Image
Image
Image
arlan (founder)

 — 7/9/25, 4:07 PM
@everyone 

Jul 9, 2025 

initialize_project tool (gives clear rules on how and when to use Nia MCP to IDEs like cursor, windsurf, and VS Code)
renaming (rename both docs and indexed repos either through MCP or UI)
Image
Image
Image
arlan (founder)

 — 7/12/25, 12:02 PM
Added very simple cursor setup for Nia MCP.

Start now: https://docs.trynia.ai/integrations/nia-mcp
Image
Nia AI Documentation
Nia Context MCP - Nia AI Documentation
Supercharge Cursor, Cline, Windsurf, and other AI coding assistants with codebase understanding and documentation search
Nia Context MCP - Nia AI Documentation
arlan (founder)

 — 7/21/25, 10:50 PM
@everyone 

Added a full code graph visualization feature using graph db, including  graph extraction, and an interactive frontend for exploring code structure and relationships.
Improved indexing speed by 2-2.5x yay!

demo: https://youtu.be/LXlG7DwtJXo?si=Vq5VARsJEchogmgY
YouTube
aarlan r
Nia | Tool: visualize codebase
Image
arlan (founder)

 — 7/23/25, 3:32 PM
@here
service is down for 20-30 min due to heavy usage! sorry 😦

scaling some stuff rn and should be live in 30
arlan (founder)

 — 7/26/25, 11:25 AM
@here 

258 discord members
arlan (founder)

 — 7/28/25, 11:44 AM
@here
Jul 28, 2025

Nia can now decide whether to fetch specific sources from the codebase or web to improve retrieval.
https://x.com/arlanrakh/status/1949863670688964862

Added very quick setup for cursor users: https://docs.trynia.ai/quick-setup-cursor
1) get you api key at app.trynia.ai
2) run 'pipx install nia-mcp-server' in the terminal
3) pipx run --no-cache nia-mcp-server setup YOUR_API_KEY

then check you cursor's mcp.json 🙂
Arlan (@arlanrakh)
nia can now decide whether to fetch specific sources from the codebase or web to improve retrieval.

watch me test this feature on @mail0dotcom.
Image

X•7/28/25, 9:05 AM
Nia AI Documentation
Quick Setup for Cursor - Nia AI Documentation
Get Nia MCP running in Cursor in under 2 minutes
Quick Setup for Cursor - Nia AI Documentation
arlan (founder)

 — 7/28/25, 10:53 PM
@everyone 

if you use cursor, watch this 1 minute guide on how to set up Nia using terminal.

https://x.com/arlanrakh/status/1950070233781452857
Arlan (@arlanrakh)
here's how to make your coding agent way smarter:
Image

X•7/28/25, 10:45 PM
arlan (founder)

 — 7/30/25, 11:09 AM
@here


updated UI
better query tracking

https://x.com/arlanrakh/status/1950618751667511777
Arlan (@arlanrakh)
- new dashboard ui
- track agent queries
- better tool calling insights

live at app . trynia . ai
Image

X•7/30/25, 11:05 AM
arlan (founder)

 — 8/1/25, 4:57 PM
@everyone 

Added continuous repository indexing using github and scheduled polling with cron jobs to keep project data up to date.

New Features
Integrated webhook handling for incremental indexing on push events.
Added fallback polling workflows (hourly, 6-hour, daily) for repos without working webhooks (public repo that aren't forked by you etc).

demo:
https://x.com/arlanrakh/status/1951124086937231497
Arlan (@arlanrakh)
one of the teams using Nia asked for 24/7 indexing of any codebase so MCP would stay up to date with all changes.

i did it the same day they asked.

releasing soon!
Image

X•7/31/25, 8:33 PM
arlan (founder)

 — 8/1/25, 11:08 PM
@everyone 

before you could only index entire repositories. 

now, Nia supports indexing specific folders.

in this example, I used /docs folder instead of the whole repo, so I can save more time and get the information I need in under a minute.

https://x.com/arlanrakh/status/1951500392803737627
Arlan (@arlanrakh)
before you could only index entire repositories.

now, Nia supports indexing specific folders.

in this example, I used @TracerootAI's /docs folder instead of the whole repo, so I can save more time and get the information I need in under a minute.
Image

X•8/1/25, 9:28 PM
+ 1 more very important fix:

if you are indexing entire docs, Nia will now index all pages with 99% accuracy (made some tweaks)
arlan (founder)

 — 8/7/25, 11:50 PM
@here 

improved web search (nia_web_search) to give LLM friendly results to coding agents (instead of basic info retrieved from the web, it now transforms it into LLM friendly context on the go) 
Image
Image
arlan (founder)

 — 8/16/25, 5:12 PM
@everyone 

what’s new

index GitHub issues with optional comment chunks.
search across code and issues in one go, with issue signals surfaced in results.
follow-up question suggestions appear in search, docs chat, and repo queries to guide next steps.

bug fixes

fixed URL normalization that could duplicate or miss pages.
corrected settings so crawls grab the right content.
fixed link parsing to index specific links reliably.

improvements

indexing-only credits now power the API. listing, renaming, deleting, status, and queries stay free.
no per-minute rate limits so indexing jobs do not get throttled.
longer timeouts for big indexes, up to 3 hours.
arlan (founder)

 — 8/20/25, 7:02 PM
@everyone 

documentation indexing is now 5x faster!
arlan (founder)

 — 9/17/25, 9:31 PM
@everyone 


Partnership with Chroma: Native Package Search in Nia

I've partnered with Chroma to bring native package source code search to Nia. With this addition fully integrated, Nia can now query source code across npm, PyPI, crates.io, and Go modules which unlocks powerful new ways to ground coding tasks in real package data.

What’s New:

1) Nia Package Search
Added package_search_grep for regex-based code search.
Added package_search_hybrid for semantic + regex hybrid exploration.
Added package_search_read_file for fine-grained file lookups.
Available as an API -> https://docs.trynia.ai/api-reference/package-search/search-package-source-code-with-regex

Works across major registries: npm, PyPI, crates.io, and Go modules. Some of the example queries you can test it on: 
In numpy, what environment variables or compile-time flags switch kernels, and how do you plug in a custom inner loop?
How do I stream responses with AI SDK? Use package search.
Search Posthog and tell me how do they handle analytics and usage monitoring.

simply restart your Nia MCP and it will display new changes!

2) Added easy support for Codex CLI on onboarding overlay:
codex mcp add nia --env NIA_API_KEY=YOUR_API_KEY --env NIA_API_URL=https://apigcp.trynia.ai/ -- pipx run --no-cache nia-mcp-server

3) Added unified resource management tools for listing, checking, renaming, and deleting resources (meaning less tools for MCP which gives agents more room to breathe) 
Image
arlan (founder)

 — 9/18/25, 10:40 PM
some small changes to make it easier for agents to pass params: 

When querying, pass documentation sources as display names, URLs, or UUIDs (e.g., ["Vercel AI SDK - Core", "https://docs.trynia.ai/"]).
Use PATCH /data-sources/rename with {identifier, new_name} instead of the UUID-only path; legacy path still works.
You must now specify repositories/sources explicitly; automatic “search all” behavior is removed.
Local filesystem index/scan endpoints are removed; status endpoint remains (UUID only).
 
arlan (founder)

 — 9/18/25, 11:22 PM
@here

bunch of ppl asked me to add examples of how engineers can get the most out of nia

shipped + minor updates to API 

https://docs.trynia.ai/example-workflows/overview
Nia AI Documentation
Example Workflows - Nia AI Documentation
Explore common workflows and use cases with Nia AI
Example Workflows - Nia AI Documentation
arlan (founder)

 — 9/19/25, 1:25 PM
@everyone 

introducing a new way to report bugs:

i’ve added a tool inside nia that lets anyone report a bug directly from the IDE. once submitted, the report reaches my phone in just 0.5 seconds.

i'll be notified instantly via email, slack, and imessage.

https://youtu.be/BSO7LO_5dAs?si=d1tSBwwL1V2BoEEx
YouTube
arlan
nia report bug feature
Image
arlan (founder)

 — 9/20/25, 3:20 PM
@here

fix:
mark large text metadata (>3 KB) as non-filterable based on samples to avoid 4096-byte limit errors.

improve: 
onboarding overlay: switched tabs to a searchable IDE combobox, added copyable install/command/config blocks with auto-inserted API key, and simplified header/actions.
arlan (founder)

 — 9/22/25, 4:44 PM
@everyone 

Introducing Cross-Agent Context Sharing
Preserve the most important context across any agent. This makes it super easy to hand off conversations between different AI agents (like from Cursor to Claude Code) without losing any context. Save your chats, search them later, and keep your workflow seamless. 

---

What's New?
Core Feature: Share Contexts Across Agents
Save entire conversation histories (including code snippets, plans, and decisions).
Pick them up in another chat / coding agent (it also saves all your interactions and queries you had with Nia)
Example: Finish planning in Cursor → Jump to Claude Code to implement

---

New MCP Tools
save_context → Save with title, summary, content, tags, and more (with validation).
list_contexts → List your contexts with pagination and filters.
retrieve_context → Pull up a full context by ID.
search_contexts → Search by keywords, tags, or source.
update_context → Update details like title or tags.
delete_context → Remove a context.

---
Demo: https://youtu.be/vEv_BnZF0EQ?si=-pVPYwuYtHOzOI6s
YouTube
arlan
Nia: Cross-Agent Context Sharing
Image
arlan (founder)

 — 9/23/25, 8:49 PM
Added a contexts tab in /overview with cards, a details dialog, and search/filters so users can view, edit, rename, and delete saved contexts 🙂
Image
Image
arlan (founder)

 — 9/25/25, 10:09 AM
@here

The issue with retrieve_context tool was fixed!
Some people got this error: "Error retrieving context: 'NoneType' object has no attribute 'get'" 
arlan (founder)

 — 9/29/25, 8:32 PM
@everyone 

good morning! here are some updates:
1) claude-sonnet 4.5 is now available in Nia 
2) initial context consumption for Nia decreased from 9.39% to 7.5% (claude code)
3) Nia now has ~700 of the most popular Ruby gems pre-indexed according to https://bestgems.org/total. let me know if you need any specific ones or have any questions!
arlan (founder)

 — 9/30/25, 4:17 PM
@everyone 

I added a repository file hierarchy API so the agent can first map out repo’s structure, then read individual files based on that hierarchy. Work really good with read_source_content tool that allows to directly check files / links!
Image
arlan (founder)

 — 10/7/25, 10:41 PM
@everyone 

added a repo for those who wonder what codebases Nia has pre-indexed (around 6k popular codebases in total)! 

https://github.com/arlanrakh/packages-indexed-in-nia (shoutout to my boys @ chroma db) 
GitHub
GitHub - arlanrakh/packages-indexed-in-nia
Contribute to arlanrakh/packages-indexed-in-nia development by creating an account on GitHub.
GitHub - arlanrakh/packages-indexed-in-nia
arlan (founder)

 — 10/14/25, 7:00 AM
@everyone 

Changelog for Oct 14, 2025
New Features
NEW! Regex search: Implemented regex search capabilities, allowing users to combine vector, graph, and direct search with regex for a deeper understanding of indexed codebases. This works especially well when trying to explore or understand a framework.

NEW! Github file tree: You can now use Nia to retrieve any github file tree of any codebase if you want your agent to dynamically search through specific files (great when you combine that + vector search + direct file read)

NEW! Index from UI: You can now index codebases and documentation directly from the UI. You’ll notice a small “+” icon on the Overview page.

Fewer tools = better context. MCPs are still new, and having too many tools can cause agents to get slightly confused and occasionally miss important information. I’ve combined many tools into a single one, for example, merging separate tools like rename_context and update_context into a context tool that supports multiple actions. This reduced the total number of tools from over 25 to just 14!

Indexing Improvements
Incremental Indexer: Configured for larger batch writes and improved retriever cache locality.
Added namespace cache warming, f16 embeddings, optimized metadata sanitizer, and a custom code tokenizer.

Miscellaneous
Improved sidebar spacing: Adjusted layout to prevent items from overlapping.
Image
Image
arlan (founder)

 — 10/22/25, 1:39 AM
@everyone 

Changelog for Oct 22, 2025
Introducing Nia Oracle, an open source repo that provides pre-configured rules and prompts that teach AI coding agents how to effectively use Nia.
Why does it matter?
Mistakes in the research phase become a flood of silent bugs. Every missing file, every hidden dependency is a future headache.
Spec-first development isn’t just a methodology but the only way to turn fragile prototypes into robust, production-ready automation. If you care about code quality, reviewability, and actually scaling agent-powered dev, context is everything.

You can try it by checking out GitHub repo below and copying all instructions for your coding agent of choice (like claude code subagent). 


MY ASK: please let me know what is missing (nitpicks, rules, agent configs, etc) in ⁠feature-request or ⁠general .
https://github.com/nozomio-labs/nia-rules-for-agents 
GitHub
GitHub - nozomio-labs/nia-rules-for-agents: This repository provide...
This repository provides pre-configured rules and prompts that teach AI coding agents how to effectively use **Nia**. - nozomio-labs/nia-rules-for-agents
GitHub - nozomio-labs/nia-rules-for-agents: This repository provide...
arlan (founder)

 — 11/10/25, 8:47 AM
@everyone 

Changelog for Nov 10, 2025
🚀 New Features

Organizations are now live
• Share context across teams
• Share remote codebases, code docs, and saved chats
• Seat-based billing + RBAC
• Team analytics for visibility

One-click MCP setup
• Automatically sets up any coding agent with a single script generated during onboarding

Complex document indexing
• Nia now can index complex documents and store them:

   ✅ Excel spreadsheets (.xlsx, .xls) → converts sheets to HTML → Markdown
   ✅ Word docs (.docx, .doc, .odt, .rtf) → text, headings, lists, tables
   ✅ PDFs (.pdf) → text + layout + OCR for scanned docs

✨ Improvements

Brand-new onboarding flow
• Faster, simpler, effortless setup

2× faster load times + stronger security

🔗 Try it now: trynia.ai 
Image
arlan (founder)

 — 11/11/25, 8:02 AM
Changelog for Nov 11, 2025
@everyone 

You can now get 7-day free trial if you are solo user (not on org account) + improved "context" tool. 🎉
More here:

7-day free trial in billing (go to personal account -> activate 7 day free trial by adding payment method)
Workspace detection for context tool (git root, branch, remote, project type/name, package manager) with relevance scoring; surfaced in Context Card/Details.
context tool supports new filters: scope, workspace, directory, and file_overlap.
save_context now accepts workspace_metadata, file_metadata, workspace_override
FINALLY better dashboard UI
arlan (founder)

 — 11/12/25, 7:35 PM
@everyone 

Mini update for Nov 12, 2025
You can now semantically search across all of your saved chats from coding agents like Cursor, Claude Code, Cline, and more.

1) Install Nia MCP (app.trynia.ai).
2) Ask your coding agent to save its chat history -> "save context using Nia".
3) Bring that context anywhere you need it (cursor <> claude code <> codex).
arlan (founder)

 — 11/13/25, 3:27 PM
@everyone 

Update for Nov 13, 2025
1) You’re no longer locked into a single coding agent. You can now search across all of your saved chats from coding agents like Cursor and Claude Code.

2) Over the past two days I’ve built a custom router that matches you to the best docs or codebases you’ve indexed without needing to specify them. Just make a query and Nia will handle the rest.

3) New documentation and improved indexing speed.

https://tenor.com/view/woah-shock-exciting-excited-anime-gif-6783658351154785062
arlan (founder)

 — 11/13/25, 3:44 PM
here is the preview of how you don't have to specify repo / docs if they are already indexed by you. 

note that before you would have to ask your coding agent to list active sources before making a query. it uses llm based + fuzzy match router behind the scenes with a very small model that dynamically generates hints which then make a proper match with your active sources.
arlan (founder)

 — 11/21/25, 6:40 PM
@everyone 

Update for Nov 21, 2025
🎊 Announcement: Nia by Nozomio achieved state-of-the-art (SOTA) results on our internal benchmark evaluating hallucination rates in code generation, specifically when coding agents like Cursor attempt to use new and beta features that aren't present in an LLM's training data. Our context layer drastically reduces mistakes with bleeding-edge libraries, letting agents reliably find and implement brand-new capabilities. You can read about metholody used here 🎊 


Nia Oracle Agent: New autonomous research agent with extended thinking. Combines documentation search, regex search, GitHub tree inspection, and source content retrieval into one workflow. Available here!

Unified Search Mode: Merged search_codebase and search_documentation into a single MCP search tool with smart auto-routing when no source is specified

Email Notifications: Optional email alerts when repository or documentation indexing finishes

Improved Overview Page: Added search and filter for repos and docs, plus UI controls for notification preferences

Mixed Query Handling: Query multiple docs and codebases at the same time

Onboarding Improvements: Added support for Google Antigravity and Trae for fast installation

Bug Fix: Fixed issue where opening indexed documentation pages would load blank and throw an error.
 
Image
arlan (founder)

 — 11/22/25, 11:10 AM
@everyone 

:614540188747563008:  # Update for Nov 22, 2025 :614540188747563008: 

Revamped the app UI with a new sidebar and route-specific loading states, and improved performance.

This reduces bundle size by 93.4% and improves perceived speed across the dashboard.

 Check it out -> https://app.trynia.ai/
arlan (founder)

 — 11/22/25, 8:10 PM
mini update :614540188747563008: 

Added new popover post-onboarding so users can see what Nia can do in action immediately
UI is much more stable
Github auth issues are fixed!
Image
Image
arlan (founder)

 — 11/24/25, 9:42 AM
You can now create tickets in ⁠ticket-create channel. Whether it is support or bug report, just send it there!
arlan (founder)

 — 11/25/25, 11:54 AM
@everyone 
Introducing the most comprehensive research agent for your technical documentation, powered by the Nozomio API (Update for November 25, 2025). :1092472431081427034:
I built it using Nozomio's SOTA search tools designed to reduce code hallucinations in LLMs. It turns your indexed codebases and documentation into a dynamic tree that the agent can access on the fly, using optimized search to reduce code hallucinations.

+ Now using the latest Anthropic model, Claude Opus 4.5.

In this example, I used Mintlify’s open source codebase and documentation to get a concise overview of their Mintlify Agent endpoints and usage guide, including examples.

Agentic search is the future, and this agent brings it all together. It can access and fetch information from the web and transform your indexed sources into a dynamic file and web tree that the agent can traverse whenever it wants to grep, access a file, or get an overview. It is also powered by the same low-latency vector database used by Cursor, Notion, and others, enabling the agent to combine best-in-class semantic retrieval with precise BM25 search.

It is generally available for all Nia Pro users at app.trynia.ai 
arlan (founder)

 — 12/4/25, 10:46 AM
Hey @everyone !

! HUGE ! Changelog for Dec 4, 2025
Added the most requested feature: pre-indexed public sources. You can now browse and subscribe to repos and docs that others have already indexed, so you get instant access without waiting for your own indexing job to finish.
Brand new way to search documentation using agentic search. When agents index documentation, we now build a virtual filesystem over the entire docs structure. This unlocks brand new capabilities:

doc_tree -Browse full docs structure as a file tree

doc_ls- List directories and pages in any folder

doc_read -Open a page by path instead of remembering full URLs

doc_grep - Regex search across all docs with contextual snippets

Example usage:

doc_tree("nextjs-docs")
doc_ls("firecrawl-docs", "/api")
doc_read("nextjs-docs", "/app/routing/introduction")
doc_grep("vercel-ai-sdk", "streaming")


Your agents can now navigate and search documentation as if it were a real folder on disk, while still benefiting from semantic search and embeddings behind the scenes.

Added automatic documentation updates with smart change detection. We now monitor docs using content hashes. When pages change, we trigger reindexing so your context stays fresh without manual refresh or full reindex waits.
“search” tool is now way faster. The new fast retrieval mode brings results in 100–500 ms instead of 1000+ ms.
Added a new remote MCP architecture. Nia now exposes an HTTP MCP server so tools and agents can connect programmatically using API keys, without running anything locally. Simply paste this into your coding agent:

  "nia": {
      "url": "https://apigcp.trynia.ai/mcp",
      "transport": "http",
      "headers": {
        "Authorization": "Bearer NIA_API_KEY"
      }
    }


Added easy MCP setup for: Roo Code, Kilo Code, Gemini CLI, Qwen Coder, Opencode, Visual Studio 2022, Crush, Qodo Gen, Copilot CLI, Copilot Coding Agent, Factory, Amp, Claude Desktop, OpenAI Codex, Zed, Augment Code, JetBrains AI Assistant, Kiro, LM Studio, BoltAI, Perplexity Desktop, Warp, Amazon Q Developer CLI, Windows Configuration

if you paste docs.example.com/llms.txt, Nia will automatically index all pages listed in that llms.txt file. Previously, pasting the llms.txt URL directly would fail because the system only checked for that file when processing a regular link. This update gives users more flexibility.
 
Image
arlan (founder)

 — 12/7/25, 2:10 PM
Hey @everyone !

Mini Changelog for Dec 7, 2025
1) Enhanced Documentation Search: Added doc_read with line range slicing and content truncation, and improved doc_grep with token-efficiency parameters for partial reads and multi-project batching.

New parameters that doc_grep accepts (for token efficiency when fetching documentation): 

path (str, default: "/") - Limit search to this path prefix
context_lines (Optional[int]) - Lines before AND after (shorthand for A/B)
A (Optional[int]) - Lines after each match (like grep -A)
B (Optional[int]) - Lines before each match (like grep -B)
case_sensitive (bool, default: False) - Case-sensitive matching (default: insensitive)
whole_word (bool, default: False) - Match whole words only
fixed_string (bool, default: False) - Treat pattern as literal string, not regex
max_matches_per_file (int, default: 10) - Max matches per file
max_total_matches (int, default: 100) - Max total matches
output_mode (Literal["content", "files_with_matches", "count"], default: "content") - Output format
highlight (bool, default: False) - Add >>markers<< around matched text

2) Replaced regex_search with code_grep search for better code example search across indexed codebases. Replaced it across all agents, APIs, and workflows. 

3) Increased indexing concurrency per user from 3 to 10

4) Token verification caching and pooled HTTP clients for MCP server 

5) Reduced DB queries for better performance + all DB timestamps now use timezone-aware UTC (haha yes, finally).
arlan (founder)

 — 12/8/25, 9:12 AM
Hey @everyone !

Changelog for Dec 8, 2025
New pricing is now live. Let me know your thoughts / suggestions. 

Free
3 lifetime indexes
50 queries per month
20 web searches per month
50 package searches per month
5 contexts
Deep research disabled
Oracle disabled

Pro ($15 per month)
50 indexing per month
1000 queries per month
30 deep research per month
200 web searches per month
Unlimited package search
100 contexts
30 Oracle per month

Startup ($50 per engineer per month)
150 indexing per month
Unlimited queries
100 deep research per month
Unlimited web search
Unlimited package search
Unlimited contexts
100 Oracle per month

Enterprise (custom)
Everything unlimited
SOC 2
SLA
Dedicated onboarding/support
Custom infrastructure and security options
arlan (founder)

 — 12/10/25, 3:49 PM
@everyone 

:1092472431081427034:  Changelog for Dec 10, 2025 :1092472431081427034: 

New Universal Search

Added a global universal search feature that no longer requires specifying any parameters. It automatically searches across all pre-indexed public sources and returns the most relevant insights.
Bug fix: Fixed empty results and .md/.mdx path mapping by fetching full pages and correctly resolving documentation URLs.

New API Endpoints

POST /universal-search: Query all public indexed sources without specifying any parameters. -> https://docs.trynia.ai/api-reference/search-&-research/universal-search-across-all-public-sources

GET /usage: Returns summarized usage stats for indexing, queries, and search. -> https://docs.trynia.ai/api-reference/usage/

Mistral Vibe CLI Support

Mistral Vibe CLI doesn't support MCPs officially, but we figured it out. We modified their internal config so Nia MCP just works.
Sign up → one-click install using our script → done. Or use this manual installation guide: 

---
[[mcp_servers]]
name = "nia"
transport = "streamable-http"
url = "https://apigcp.trynia.ai/mcp"

[mcp_servers.headers]
Authorization = "Bearer YOUR_API_KEY"
---

Mistral Vibe CLI uses TOML format for configuration. The configuration should be added to your existing config file at:

macOS/Linux: ~/.vibe/config.toml
Windows: %USERPROFILE%.vibe\config.toml
 
arlan (founder)

 — 12/11/25, 6:20 PM
@everyone 

New: AI agent in Discord

We just added an AI agent trained on Nia’s documentation to this Discord.

You can ask it questions in the ⁠ask-ai channel or mention it directly in any channel.

The agent is @ Nozomio Oracle.

Feel free to use it for product questions, docs, and how things work.
Introducing Nozomio Oracle: Your AI Discord Guide
2 Messages ›
There are no recent messages in this thread.
arlan (founder)

 — 12/12/25, 5:33 PM
@everyone 

Changelog | December 12, 2025 :1092472431081427034:
New
Search Relevance: Improved the /universal-search API with a better reranking system, faster navigation, and lower response times.

For those unfamiliar:
The Universal Search API queries all pre indexed namespaces created by ALL users and returns token efficient results under 2000 characters in under 10 seconds. It works via MCP when no parameters are provided to the search tool, or directly through the hosted API endpoint.

Performance and Infrastructure
Caching: Adjusted settings to reduce background refetches and improve load times.
Timeouts: Added explicit timeout handling for slow API requests (Nia Oracle should be more stable).

UX / UI
UI Updates: Updated component layouts, spacing, and card structure.
Loading States: Added and refined loading indicators and skeletons.
Onboarding: Fixed middleware causing incorrect redirects for authenticated users.
 
arlan (founder)

 — 12/13/25, 8:43 PM
@everyone 

Changelog | December 13, 2025
Nia Oracle Updates + Better Usage Tracking

New Oracle story page /agent/playground/[sessionId] to view and continue research, chat about results, and export reports
Follow-up chat on completed research, with messages saved per session
More reliable streaming with polling fallback, better reconnects, and safer abort handling
UI improvements: usage limit cards, session titles in history, and better caching for API routes
Performance boost: faster history loading by excluding large fields from queries
Added @mentions in the oracle playground to reference projects and data sources with autocomplete

See it in action:
arlan (founder)

 — 4:01 AM
Changelog | December 14 - 15, 2025 :1003303151589400666:
What’s new
Improved grep and indexing
More reliable code and doc grep with exhaustive search mode and better match grouping.

Faster and smoother UI
Data sources now load progressively with search, filters, and pagination. Large lists feel much snappier.

More resilient research streaming
Oracle research streams recover cleanly if connections drop, without duplicated or missing updates.

Better stability around billing and usage limits
Improved handling of edge cases so usage, limits, and subscriptions behave more predictably.
Improvements
Fewer false positives when detecting documentation vs code.
Safer handling of malformed responses, with graceful fallbacks instead of errors.
Improved performance and reliability under heavy load.


Try Nia -> https://app.trynia.ai/overview 
Nia
Nia