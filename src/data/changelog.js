export const changelog = [
  // JULY 2025
  {
    id: "launch-v0",
    date: "Jul 4, 2025",
    month: "july",
    title: "🚀 Nia MCP v0 Launch",
    description: "Nia MCP v0 is now live! This groundbreaking release lets you bulk-index dozens of GitHub repos or entire documentation sites in one simple MCP call. Features a deep-research agent for comprehensive software engineering analysis. Lightning-fast setup with pip install nia-mcp-server. Works seamlessly with Cursor, VS Code, JetBrains, and any MCP-compatible IDE. No more juggling tabs or manual copy-paste—keep your context store effortlessly up to date.",
    type: "launch",
    icon: "🚀"
  },
  {
    id: "overview-page",
    date: "Jul 4, 2025",
    month: "july",
    title: "Overview Page",
    description: "Added /overview page to check indexed docs and repos when using MCP. This makes it much easier to see what you've already indexed and manage your resources without having to use MCP tools. A simple dashboard view for all your indexed content.",
    type: "feature",
    icon: "📊"
  },
  {
    id: "evaluations",
    date: "Jul 6, 2025",
    month: "july",
    title: "93% Accuracy with Nia",
    description: "Ran internal evaluations using the Skyvern open source codebase to measure coding agent accuracy. Baseline: Cursor Agent powered by Claude-Sonnet-4-MAX scored 66% accuracy across realistic developer questions. With context injection via Nia, accuracy jumped to 93%! The synthetic evaluation data was generated using OpenAI's deep research with Skyvern as the sole source, and everything was double-checked to ensure validity.",
    type: "milestone",
    icon: "📈"
  },
  {
    id: "vector-db-improvements",
    date: "Jul 6, 2025",
    month: "july",
    title: "Vector DB Improvements",
    description: "Major improvements to vector database retrieval, speed, and consistency. Fixed API key creation and deletion issues. Massively increased the crawl limit for docs indexing from 100 pages to 1000 pages—now you can index entire large documentation sites! Finally updated the Discord invite link as well.",
    type: "improvement",
    icon: "⚡"
  },
  {
    id: "live-tracking",
    date: "Jul 6, 2025",
    month: "july",
    title: "Live Job Tracking",
    description: "Added live tracking for active and completed indexing jobs. When you start indexing or scraping in Cursor, it's now much easier to just go to app.trynia.ai to check live status instead of constantly calling the check_status tool. See your jobs update in real-time!",
    type: "feature",
    icon: "👁️"
  },
  {
    id: "initialize-project",
    date: "Jul 9, 2025",
    month: "july",
    title: "Initialize Project Tool",
    description: "New initialize_project tool that gives clear rules on how and when to use Nia MCP to IDEs like Cursor, Windsurf, and VS Code. This helps agents understand the optimal way to leverage Nia's capabilities. Also added renaming functionality—you can now rename both docs and indexed repos either through MCP or the UI!",
    type: "feature",
    icon: "🔧"
  },
  {
    id: "simple-setup",
    date: "Jul 12, 2025",
    month: "july",
    title: "Simple Cursor Setup",
    description: "Added a very simple Cursor setup guide for Nia MCP. The streamlined documentation at docs.trynia.ai/integrations/nia-mcp makes it incredibly easy for new users to get started. No more complex configuration—just follow the simple steps and you're ready to go!",
    type: "improvement",
    icon: "✨"
  },
  {
    id: "code-graph",
    date: "Jul 21, 2025",
    month: "july",
    title: "Code Graph Visualization",
    description: "Added a complete code graph visualization feature using graph database technology, including graph extraction and an interactive frontend for exploring code structure and relationships. This lets you visually navigate complex codebases and understand dependencies at a glance. As a bonus, indexing speed improved by 2-2.5x! Check out the demo video to see it in action.",
    type: "feature",
    icon: "🕸️"
  },
  {
    id: "smart-fetching",
    date: "Jul 28, 2025",
    month: "july",
    title: "Smart Source Fetching",
    description: "Nia can now intelligently decide whether to fetch specific sources from the codebase or web to improve retrieval accuracy. This adaptive approach ensures you get the most relevant context every time. Also added a very quick setup specifically for Cursor users—just run three simple commands in the terminal: 'pipx install nia-mcp-server', then 'pipx run --no-cache nia-mcp-server setup YOUR_API_KEY', and check your mcp.json!",
    type: "feature",
    icon: "🧠"
  },
  {
    id: "new-dashboard",
    date: "Jul 30, 2025",
    month: "july",
    title: "New Dashboard UI",
    description: "Complete UI refresh with better query tracking and detailed tool calling insights. The new dashboard gives you visibility into what your agents are doing, which tools they're using, and how Nia is helping them. Live at app.trynia.ai with improved performance and usability!",
    type: "improvement",
    icon: "🎨"
  },

  // AUGUST 2025
  {
    id: "continuous-indexing",
    date: "Aug 1, 2025",
    month: "august",
    title: "Continuous Repository Indexing",
    description: "Added continuous repository indexing using GitHub webhooks and scheduled polling with cron jobs to keep project data automatically up to date. Integrated webhook handling for incremental indexing on push events—your codebase context updates in real-time! Added fallback polling workflows (hourly, 6-hour, daily) for repos without working webhooks, like public repos that aren't forked by you. One team asked for 24/7 indexing and we shipped it the same day!",
    type: "feature",
    icon: "🔄"
  },
  {
    id: "folder-indexing",
    date: "Aug 1, 2025",
    month: "august",
    title: "Folder-Specific Indexing",
    description: "Before, you could only index entire repositories. Now, Nia supports indexing specific folders! This is huge for large monorepos. In the example demo, indexing just the /docs folder instead of the whole repo saved massive time and got the needed information in under a minute. Perfect for when you only need documentation or specific parts of a codebase.",
    type: "feature",
    icon: "📁"
  },
  {
    id: "web-search-llm",
    date: "Aug 7, 2025",
    month: "august",
    title: "LLM-Friendly Web Search",
    description: "Improved nia_web_search to give LLM-friendly results to coding agents. Instead of returning basic information retrieved from the web, it now transforms results into LLM-friendly context on the go. This makes it much easier for agents to understand and use web search results in their reasoning and code generation.",
    type: "improvement",
    icon: "🌐"
  },
  {
    id: "github-issues",
    date: "Aug 16, 2025",
    month: "august",
    title: "GitHub Issues Indexing",
    description: "Index GitHub issues with optional comment chunks, making it easy to search across both code and issues in one unified query. Issue signals are now surfaced in search results! Follow-up question suggestions appear in search, docs chat, and repo queries to guide your next steps. Bug fixes include URL normalization to prevent duplicate/missing pages, corrected crawler settings, and fixed link parsing for reliable indexing. Also made indexing credit-based—listing, renaming, deleting, status checks, and queries stay free!",
    type: "feature",
    icon: "🐛"
  },
  {
    id: "5x-faster-docs",
    date: "Aug 20, 2025",
    month: "august",
    title: "5x Faster Doc Indexing",
    description: "Documentation indexing is now 5 times faster! This massive performance improvement means you can index even the largest documentation sites in a fraction of the time. No more long waits—get your context indexed and start coding faster.",
    type: "milestone",
    icon: "🏎️"
  },

  // SEPTEMBER 2025
  {
    id: "chroma-partnership",
    date: "Sep 17, 2025",
    month: "september",
    title: "Partnership with Chroma",
    description: "Partnered with Chroma to bring native package source code search to Nia! Query source code across npm, PyPI, crates.io, and Go modules—unlocking powerful ways to ground coding tasks in real package data. Added package_search_grep for regex-based code search, package_search_hybrid for semantic + regex hybrid exploration, and package_search_read_file for fine-grained file lookups. Available as an API! Try queries like: 'In numpy, what environment variables switch kernels?' or 'How do I stream responses with AI SDK?' or 'Search Posthog for analytics handling'.",
    type: "partnership",
    icon: "🤝"
  },
  {
    id: "unified-resources",
    date: "Sep 17, 2025",
    month: "september",
    title: "Unified Resource Management",
    description: "Added unified resource management tools for listing, checking, renaming, and deleting resources. Fewer tools for MCP means more room for agents to breathe and reason effectively! Query documentation sources as display names, URLs, or UUIDs (e.g., 'Vercel AI SDK - Core' or 'https://docs.trynia.ai/'). Simplified PATCH endpoint for renaming. Also added easy support for Codex CLI during onboarding.",
    type: "improvement",
    icon: "🎯"
  },
  {
    id: "example-workflows",
    date: "Sep 18, 2025",
    month: "september",
    title: "Example Workflows",
    description: "A bunch of people asked for examples of how engineers can get the most out of Nia, so we shipped comprehensive example workflows! Plus minor API updates for better usability. Check out docs.trynia.ai/example-workflows/overview for common use cases and best practices.",
    type: "feature",
    icon: "📚"
  },
  {
    id: "bug-report-tool",
    date: "Sep 19, 2025",
    month: "september",
    title: "Bug Report from IDE",
    description: "Introducing a revolutionary way to report bugs: a tool inside Nia that lets anyone report a bug directly from the IDE. Once submitted, the report reaches the founder's phone in just 0.5 seconds! Instant notifications via email, Slack, and iMessage mean bugs get attention immediately. No more lost bug reports in forgotten channels!",
    type: "feature",
    icon: "🐞"
  },
  {
    id: "cross-agent-context",
    date: "Sep 22, 2025",
    month: "september",
    title: "Cross-Agent Context Sharing",
    description: "Introducing Cross-Agent Context Sharing! Preserve the most important context across any agent, making it super easy to hand off conversations between different AI agents (like from Cursor to Claude Code) without losing any context. Save entire conversation histories including code snippets, plans, and decisions. Pick them up in another chat or coding agent—it even saves all your interactions and queries with Nia! New MCP tools: save_context, list_contexts, retrieve_context, search_contexts, update_context, and delete_context. Example: Finish planning in Cursor → Jump to Claude Code to implement!",
    type: "feature",
    icon: "🔗"
  },
  {
    id: "claude-45",
    date: "Sep 29, 2025",
    month: "september",
    title: "Claude Sonnet 4.5",
    description: "Claude Sonnet 4.5 is now available in Nia! Initial context consumption for Nia decreased from 9.39% to 7.5% in Claude Code—more room for your actual code and conversations. Also added ~700 of the most popular Ruby gems pre-indexed according to bestgems.org. Let us know if you need specific ones!",
    type: "feature",
    icon: "🤖"
  },
  {
    id: "file-hierarchy-api",
    date: "Sep 30, 2025",
    month: "september",
    title: "File Hierarchy API",
    description: "Added a repository file hierarchy API so agents can first map out a repo's structure, then read individual files based on that hierarchy. Works really well with the read_source_content tool that allows direct file and link checking! This two-step approach makes codebase exploration much more efficient.",
    type: "feature",
    icon: "🗂️"
  },

  // OCTOBER 2025
  {
    id: "6k-packages",
    date: "Oct 7, 2025",
    month: "october",
    title: "6K Pre-Indexed Packages",
    description: "Added a repo showcasing around 6,000 popular codebases that Nia has pre-indexed! Available at github.com/arlanrakh/packages-indexed-in-nia. This means instant access to popular packages without waiting for indexing. Huge shoutout to the team at Chroma DB for making this possible!",
    type: "milestone",
    icon: "📦"
  },
  {
    id: "regex-search",
    date: "Oct 14, 2025",
    month: "october",
    title: "Regex Search",
    description: "Implemented powerful regex search capabilities! Now you can combine vector search, graph search, and direct search with regex patterns for a much deeper understanding of indexed codebases. This works especially well when trying to explore or understand a framework's internals and find specific patterns across the codebase.",
    type: "feature",
    icon: "🔍"
  },
  {
    id: "github-file-tree",
    date: "Oct 14, 2025",
    month: "october",
    title: "GitHub File Tree",
    description: "You can now use Nia to retrieve any GitHub file tree of any codebase! This is great when you want your agent to dynamically search through specific files. Combine this with vector search + direct file read for maximum effectiveness in understanding repository structure.",
    type: "feature",
    icon: "🌲"
  },
  {
    id: "index-from-ui",
    date: "Oct 14, 2025",
    month: "october",
    title: "Index from UI",
    description: "You can now index codebases and documentation directly from the UI! Look for the small '+' icon on the Overview page. No need to use MCP tools or command line—just point and click to index new sources.",
    type: "feature",
    icon: "🖱️"
  },
  {
    id: "fewer-tools",
    date: "Oct 14, 2025",
    month: "october",
    title: "Fewer Tools = Better Context",
    description: "MCPs are still new, and having too many tools can cause agents to get confused and occasionally miss important information. Reduced the total number of tools from over 25 to just 14 by combining related functionality! For example, merged separate tools like rename_context and update_context into a single context tool that supports multiple actions. This gives agents more context budget for actual work.",
    type: "improvement",
    icon: "✂️"
  },
  {
    id: "nia-oracle-rules",
    date: "Oct 22, 2025",
    month: "october",
    title: "Nia Oracle Open Source",
    description: "Introducing Nia Oracle: an open source repo providing pre-configured rules and prompts that teach AI coding agents how to effectively use Nia. Why does it matter? Mistakes in the research phase become a flood of silent bugs. Every missing file, every hidden dependency is a future headache. Spec-first development isn't just methodology—it's the only way to turn fragile prototypes into robust, production-ready automation. If you care about code quality, reviewability, and scaling agent-powered dev, context is everything. Available at github.com/nozomio-labs/nia-rules-for-agents",
    type: "launch",
    icon: "📜"
  },

  // NOVEMBER 2025
  {
    id: "organizations",
    date: "Nov 10, 2025",
    month: "november",
    title: "Organizations",
    description: "Organizations are now live! Share context across teams, share remote codebases, code documentation, and saved chats. Features seat-based billing with role-based access control (RBAC) and team analytics for complete visibility into how your team uses Nia. Perfect for engineering teams that want unified knowledge sharing.",
    type: "feature",
    icon: "👥"
  },
  {
    id: "one-click-mcp",
    date: "Nov 10, 2025",
    month: "november",
    title: "One-Click MCP Setup",
    description: "Automatically sets up any coding agent with a single script generated during onboarding. Brand-new onboarding flow makes setup faster, simpler, and effortless. No more manual configuration—just run the generated script and you're done!",
    type: "feature",
    icon: "🔘"
  },
  {
    id: "complex-docs",
    date: "Nov 10, 2025",
    month: "november",
    title: "Complex Document Indexing",
    description: "Nia can now index complex documents and store them! Supports Excel spreadsheets (.xlsx, .xls) which are converted to HTML then Markdown, Word docs (.docx, .doc, .odt, .rtf) with text, headings, lists, and tables, plus PDFs (.pdf) with text, layout preservation, and OCR for scanned documents. Your internal documentation is now searchable!",
    type: "feature",
    icon: "📄"
  },
  {
    id: "free-trial",
    date: "Nov 11, 2025",
    month: "november",
    title: "7-Day Free Trial",
    description: "You can now get a 7-day free trial if you're a solo user (not on an org account)! Just go to your personal account and activate the free trial by adding a payment method. Also improved the 'context' tool with workspace detection (git root, branch, remote, project type/name, package manager) with relevance scoring. New filters include scope, workspace, directory, and file_overlap. Better dashboard UI shipped too!",
    type: "feature",
    icon: "🎁"
  },
  {
    id: "semantic-chat-search",
    date: "Nov 12, 2025",
    month: "november",
    title: "Semantic Chat Search",
    description: "You can now semantically search across all of your saved chats from coding agents like Cursor, Claude Code, Cline, and more! Simply: 1) Install Nia MCP, 2) Ask your coding agent to save its chat history using 'save context using Nia', 3) Bring that context anywhere you need it (cursor ↔ claude code ↔ codex). Never lose important conversations again!",
    type: "feature",
    icon: "💬"
  },
  {
    id: "custom-router",
    date: "Nov 13, 2025",
    month: "november",
    title: "Custom Router",
    description: "Built a custom router that matches you to the best docs or codebases you've indexed without needing to specify them manually. Just make a query and Nia will handle the rest! Uses an LLM-based + fuzzy match router behind the scenes with a very small model that dynamically generates hints which then make a proper match with your active sources. You're no longer locked into specifying sources before each query.",
    type: "feature",
    icon: "🧭"
  },
  {
    id: "sota-benchmark",
    date: "Nov 21, 2025",
    month: "november",
    title: "SOTA Hallucination Reduction",
    description: "Announcement: Nia by Nozomio achieved state-of-the-art (SOTA) results on our internal benchmark evaluating hallucination rates in code generation, specifically when coding agents like Cursor attempt to use new and beta features that aren't present in an LLM's training data. Our context layer drastically reduces mistakes with bleeding-edge libraries, letting agents reliably find and implement brand-new capabilities. Read about the methodology in our documentation!",
    type: "milestone",
    icon: "🏆"
  },
  {
    id: "oracle-agent",
    date: "Nov 21, 2025",
    month: "november",
    title: "Nia Oracle Agent",
    description: "New autonomous research agent with extended thinking! Combines documentation search, regex search, GitHub tree inspection, and source content retrieval into one powerful workflow. This agent can deeply research any technical topic and provide comprehensive answers. Available for all users!",
    type: "feature",
    icon: "🔮"
  },
  {
    id: "unified-search",
    date: "Nov 21, 2025",
    month: "november",
    title: "Unified Search Mode",
    description: "Merged search_codebase and search_documentation into a single MCP search tool with smart auto-routing when no source is specified. This simplifies the tool interface and makes it easier for agents to search without needing to know whether something is a codebase or documentation.",
    type: "improvement",
    icon: "🔄"
  },
  {
    id: "ui-revamp",
    date: "Nov 22, 2025",
    month: "november",
    title: "93.4% Bundle Size Reduction",
    description: "Revamped the entire app UI with a new sidebar and route-specific loading states. This massive optimization reduces bundle size by 93.4% and improves perceived speed across the entire dashboard! Much snappier experience at app.trynia.ai with significantly faster load times.",
    type: "milestone",
    icon: "📉"
  },
  {
    id: "opus-45",
    date: "Nov 25, 2025",
    month: "november",
    title: "Claude Opus 4.5",
    description: "Introducing the most comprehensive research agent for your technical documentation, now powered by Claude Opus 4.5! Built using Nozomio's SOTA search tools designed to reduce code hallucinations in LLMs. It turns your indexed codebases and documentation into a dynamic tree that the agent can access on the fly. Agentic search is the future—this agent can fetch from the web and transform your indexed sources into a dynamic file tree for traversal. Powered by the same low-latency vector database used by Cursor and Notion. Generally available for all Nia Pro users!",
    type: "feature",
    icon: "🎭"
  },

  // DECEMBER 2025
  {
    id: "public-sources",
    date: "Dec 4, 2025",
    month: "december",
    title: "Pre-Indexed Public Sources",
    description: "Added the most requested feature: pre-indexed public sources! You can now browse and subscribe to repos and docs that others have already indexed, so you get instant access without waiting for your own indexing job to finish. This massive library of pre-indexed content saves time and lets you start querying immediately.",
    type: "feature",
    icon: "🌍"
  },
  {
    id: "doc-filesystem",
    date: "Dec 4, 2025",
    month: "december",
    title: "Virtual Doc Filesystem",
    description: "Brand new way to search documentation using agentic search! When agents index documentation, we now build a virtual filesystem over the entire docs structure. This unlocks amazing new capabilities: doc_tree (browse full docs structure as a file tree), doc_ls (list directories and pages in any folder), doc_read (open a page by path instead of URLs), and doc_grep (regex search across all docs with contextual snippets). Your agents can now navigate and search documentation as if it were a real folder on disk! Example: doc_tree('nextjs-docs'), doc_ls('firecrawl-docs', '/api'), doc_read('nextjs-docs', '/app/routing/introduction')",
    type: "feature",
    icon: "📂"
  },
  {
    id: "auto-doc-updates",
    date: "Dec 4, 2025",
    month: "december",
    title: "Auto Documentation Updates",
    description: "Added automatic documentation updates with smart change detection! We now monitor docs using content hashes. When pages change, we trigger reindexing so your context stays fresh without manual refresh or waiting for full reindex. Your documentation context is always up to date!",
    type: "feature",
    icon: "🔄"
  },
  {
    id: "fast-search",
    date: "Dec 4, 2025",
    month: "december",
    title: "100-500ms Search",
    description: "The 'search' tool is now way faster! New fast retrieval mode brings results in 100-500 milliseconds instead of 1000+ milliseconds. This 2-5x speed improvement makes agent interactions feel much more responsive and enables rapid iteration.",
    type: "improvement",
    icon: "⚡"
  },
  {
    id: "remote-mcp",
    date: "Dec 4, 2025",
    month: "december",
    title: "Remote MCP Architecture",
    description: "Added a new remote MCP architecture! Nia now exposes an HTTP MCP server so tools and agents can connect programmatically using API keys, without running anything locally. Simply paste this into your coding agent's config and you're done—no local installation needed! This is a game-changer for cloud-based agents and simplified deployment.",
    type: "feature",
    icon: "☁️"
  },
  {
    id: "many-ide-support",
    date: "Dec 4, 2025",
    month: "december",
    title: "20+ IDE Integrations",
    description: "Added easy MCP setup for over 20 IDEs and coding tools! Including: Roo Code, Kilo Code, Gemini CLI, Qwen Coder, Opencode, Visual Studio 2022, Crush, Qodo Gen, Copilot CLI, Copilot Coding Agent, Factory, Amp, Claude Desktop, OpenAI Codex, Zed, Augment Code, JetBrains AI Assistant, Kiro, LM Studio, BoltAI, Perplexity Desktop, Warp, Amazon Q Developer CLI, and Windows Configuration. Also added automatic llms.txt support—if you paste docs.example.com/llms.txt, Nia will automatically index all pages listed!",
    type: "feature",
    icon: "🔌"
  },
  {
    id: "code-grep",
    date: "Dec 7, 2025",
    month: "december",
    title: "Enhanced Code Grep",
    description: "Enhanced documentation search with doc_read that now supports line range slicing and content truncation. Improved doc_grep with token-efficiency parameters including path filtering, context lines (A/B), case sensitivity, whole word matching, fixed string mode, match limits, output modes, and highlight markers. Also replaced regex_search with code_grep for better code example search across indexed codebases—replaced it across all agents, APIs, and workflows. Increased indexing concurrency per user from 3 to 10! Token verification caching and pooled HTTP clients for the MCP server. Reduced DB queries for better performance.",
    type: "improvement",
    icon: "🔎"
  },
  {
    id: "new-pricing",
    date: "Dec 8, 2025",
    month: "december",
    title: "New Pricing Live",
    description: "New pricing is now live! Free tier: 3 lifetime indexes, 50 queries per month, 20 web searches, 50 package searches, 5 contexts (Deep research and Oracle disabled). Pro ($15/month): 50 indexing per month, 1000 queries, 30 deep research, 200 web searches, unlimited package search, 100 contexts, 30 Oracle. Startup ($50 per engineer): 150 indexing, unlimited queries, 100 deep research, unlimited web/package search, unlimited contexts, 100 Oracle. Enterprise (custom): Everything unlimited plus SOC 2, SLA, dedicated support, and custom infrastructure options.",
    type: "launch",
    icon: "💰"
  },
  {
    id: "universal-search",
    date: "Dec 10, 2025",
    month: "december",
    title: "Universal Search",
    description: "Added a global universal search feature that no longer requires specifying any parameters! It automatically searches across all pre-indexed public sources and returns the most relevant insights. New POST /universal-search API endpoint queries all public indexed sources without parameters. Also added GET /usage endpoint that returns summarized stats for indexing, queries, and search. Bug fix for empty results and .md/.mdx path mapping.",
    type: "feature",
    icon: "🌐"
  },
  {
    id: "discord-ai",
    date: "Dec 11, 2025",
    month: "december",
    title: "Discord AI Agent",
    description: "We just added an AI agent trained on Nia's documentation to Discord! You can ask it questions in the ask-ai channel or mention it directly in any channel. The agent is @Nozomio Oracle. Feel free to use it for product questions, documentation lookups, and understanding how things work. Get instant help without leaving Discord!",
    type: "feature",
    icon: "🤖"
  },
  {
    id: "oracle-story",
    date: "Dec 13, 2025",
    month: "december",
    title: "Oracle Story Page",
    description: "Nia Oracle updates with better usage tracking! New Oracle story page at /agent/playground/[sessionId] to view and continue research, chat about results, and export reports. Follow-up chat on completed research with messages saved per session. More reliable streaming with polling fallback, better reconnects, and safer abort handling. UI improvements include usage limit cards and session titles in history. Performance boost with faster history loading by excluding large fields from queries. Added @mentions in the oracle playground to reference projects and data sources with autocomplete!",
    type: "feature",
    icon: "📖"
  },
  {
    id: "final-improvements",
    date: "Dec 15, 2025",
    month: "december",
    title: "December Polish",
    description: "Improved grep and indexing with more reliable code and doc grep using exhaustive search mode and better match grouping. Faster and smoother UI—data sources now load progressively with search, filters, and pagination. Large lists feel much snappier! More resilient research streaming where Oracle research streams recover cleanly if connections drop, without duplicated or missing updates. Better stability around billing and usage limits with improved edge case handling. Fewer false positives when detecting documentation vs code. Safer handling of malformed responses with graceful fallbacks. Improved performance and reliability under heavy load.",
    type: "improvement",
    icon: "✨"
  }
];

export const months = [
  { id: "july", name: "July", color: "#FF6B6B", entries: changelog.filter(e => e.month === "july") },
  { id: "august", name: "August", color: "#4ECDC4", entries: changelog.filter(e => e.month === "august") },
  { id: "september", name: "September", color: "#45B7D1", entries: changelog.filter(e => e.month === "september") },
  { id: "october", name: "October", color: "#96CEB4", entries: changelog.filter(e => e.month === "october") },
  { id: "november", name: "November", color: "#FFEAA7", entries: changelog.filter(e => e.month === "november") },
  { id: "december", name: "December", color: "#DDA0DD", entries: changelog.filter(e => e.month === "december") },
];

export const stats = {
  totalFeatures: changelog.filter(e => e.type === "feature").length,
  totalImprovements: changelog.filter(e => e.type === "improvement").length,
  totalMilestones: changelog.filter(e => e.type === "milestone").length,
  totalLaunches: changelog.filter(e => e.type === "launch").length,
  totalPartnerships: changelog.filter(e => e.type === "partnership").length,
  totalFixes: changelog.filter(e => e.type === "fix").length,
};

