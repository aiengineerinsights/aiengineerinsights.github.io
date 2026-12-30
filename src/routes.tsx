import { Suspense } from "react";
import { lazyWithReload } from "@/lib/lazyWithReload";
import { Routes, Route, Navigate } from "react-router-dom";

// Lazy routes split each page into its own chunk, keeping the initial
// bundle small. The prerender entry renders through the same table so
// client and static output can never drift.
const Index = lazyWithReload(() => import("./pages/Index"));
const NotFound = lazyWithReload(() => import("./pages/NotFound"));
const BlogsPage = lazyWithReload(() => import("./pages/BlogsPage"));
const BlogPost1 = lazyWithReload(() => import("./pages/BlogPost1"));
const A2ABlogPost = lazyWithReload(() => import("./pages/A2ABlogPost"));
const AgenticLLMPost = lazyWithReload(() => import("./pages/AgenticLLMPost"));
const GDPvalBlogPost = lazyWithReload(() => import("./pages/GDPvalBlogPost"));
const BlogPost2 = lazyWithReload(() => import("./pages/BlogPost2"));
const OllamaBlogPost = lazyWithReload(() => import("./pages/OllamaBlogPost"));
const HermesAgentPost = lazyWithReload(() => import("./pages/HermesAgentPost"));
const RagPillarPost = lazyWithReload(() => import("./pages/RagPillarPost"));
const ContextualRetrievalRagPost = lazyWithReload(() => import("./pages/ContextualRetrievalRagPost"));
const GraphRagVsVectorRagPost = lazyWithReload(() => import("./pages/GraphRagVsVectorRagPost"));
const McpGatewayPost = lazyWithReload(() => import("./pages/McpGatewayPost"));
const ShadowTestingPost = lazyWithReload(() => import("./pages/ShadowTestingPost"));
const BackgroundCodingAgentsPost = lazyWithReload(() => import("./pages/BackgroundCodingAgentsPost"));
const HermesOpenClawPost = lazyWithReload(() => import("./pages/HermesOpenClawPost"));
const ClaudeWatermarkPost = lazyWithReload(() => import("./pages/ClaudeWatermarkPost"));
const AIDetectorsPost = lazyWithReload(() => import("./pages/AIDetectorsPost"));
const HowToBecomeAIEngineerPost = lazyWithReload(() => import("./pages/HowToBecomeAIEngineerPost"));
const AIEngineerSkillsPost = lazyWithReload(() => import("./pages/AIEngineerSkillsPost"));
const AICodingAgentsPost = lazyWithReload(() => import("./pages/AICodingAgentsPost"));
const HermesInstallPost = lazyWithReload(() => import("./pages/HermesInstallPost"));
const HermesSkillsPost = lazyWithReload(() => import("./pages/HermesSkillsPost"));
const HermesDesktopPost = lazyWithReload(() => import("./pages/HermesDesktopPost"));
const HermesModelsPost = lazyWithReload(() => import("./pages/HermesModelsPost"));
const HermesSecurityPost = lazyWithReload(() => import("./pages/HermesSecurityPost"));
const HermesAlternativesPost = lazyWithReload(() => import("./pages/HermesAlternativesPost"));
const HermesTroubleshootingPost = lazyWithReload(() => import("./pages/HermesTroubleshootingPost"));
const AgentSecurityPost = lazyWithReload(() => import("./pages/AgentSecurityPost"));
const MCPTrustPost = lazyWithReload(() => import("./pages/MCPTrustPost"));
const OpenAIHuggingFacePost = lazyWithReload(() => import("./pages/OpenAIHuggingFacePost"));
const GithubBugBountyPost = lazyWithReload(() => import("./pages/GithubBugBountyPost"));
const ForwardDeployedEngineerPost = lazyWithReload(() => import("./pages/ForwardDeployedEngineerPost"));
const ClaudeCertifiedArchitectPost = lazyWithReload(() => import("./pages/ClaudeCertifiedArchitectPost"));
const AnthropicCertificationsPost = lazyWithReload(() => import("./pages/AnthropicCertificationsPost"));
const AgentHarnessPost = lazyWithReload(() => import("./pages/AgentHarnessPost"));
const ClaudeCodeSkillsPost = lazyWithReload(() => import("./pages/ClaudeCodeSkillsPost"));
const ClaudeManagedAgentsPost = lazyWithReload(() => import("./pages/ClaudeManagedAgentsPost"));
const CCATrapsPost = lazyWithReload(() => import("./pages/CCATrapsPost"));
const ContextEngineeringGrapeRootPost = lazyWithReload(() => import("./pages/ContextEngineeringGrapeRootPost"));
const AIEngineerSalaryPost = lazyWithReload(() => import("./pages/AIEngineerSalaryPost"));
const RagChunkingStrategiesPost = lazyWithReload(() => import("./pages/RagChunkingStrategiesPost"));
const IvfflatVsHnswPgvectorPost = lazyWithReload(() => import("./pages/IvfflatVsHnswPgvectorPost"));
const HybridSearchRagPost = lazyWithReload(() => import("./pages/HybridSearchRagPost"));
const AISystemDesignStagesPost = lazyWithReload(() => import("./pages/AISystemDesignStagesPost"));
const SoftwareFactoryToolsPost = lazyWithReload(() => import("./pages/SoftwareFactoryToolsPost"));
const OpenCodeVsClaudeCodePost = lazyWithReload(() => import("./pages/OpenCodeVsClaudeCodePost"));
const CodexVsClaudeCodePost = lazyWithReload(() => import("./pages/CodexVsClaudeCodePost"));
const VectorDatabaseForRagPost = lazyWithReload(() => import("./pages/VectorDatabaseForRagPost"));
const AgentFrameworksComparedPost = lazyWithReload(() => import("./pages/AgentFrameworksComparedPost"));
const AIEngineerInterviewQuestionsPost = lazyWithReload(() => import("./pages/AIEngineerInterviewQuestionsPost"));
const WhatIsMCPPost = lazyWithReload(() => import("./pages/WhatIsMCPPost"));
const Resources = lazyWithReload(() => import("./pages/Resources"));
const Projects = lazyWithReload(() => import("./pages/Projects"));
const TokenCounterPage = lazyWithReload(() => import("./pages/TokenCounterPage"));
const Authors = lazyWithReload(() => import("./pages/Authors"));
const TeardownsPage = lazyWithReload(() => import("./pages/TeardownsPage"));
const PrivacyPolicy = lazyWithReload(() => import("./pages/PrivacyPolicy"));
const AboutPage = lazyWithReload(() => import("./pages/AboutPage"));
const EditorialPolicyPage = lazyWithReload(() => import("./pages/EditorialPolicyPage"));
const RoadmapPage = lazyWithReload(() => import("./pages/RoadmapPage"));
const NewsletterPage = lazyWithReload(() => import("./pages/NewsletterPage"));
const SubscribedPage = lazyWithReload(() => import("./pages/SubscribedPage"));
const ThanksForBookingPage = lazyWithReload(() => import("./pages/ThanksForBookingPage"));
const AIAgentsExplainedPost = lazyWithReload(() => import("./pages/AIAgentsExplainedPost"));
const MultiAgentOrchestrationPost = lazyWithReload(() => import("./pages/MultiAgentOrchestrationPost"));
const MCPvsAPIPost = lazyWithReload(() => import("./pages/MCPvsAPIPost"));
const RemoteMCPServersPost = lazyWithReload(() => import("./pages/RemoteMCPServersPost"));
const RagVsFineTuningPost = lazyWithReload(() => import("./pages/RagVsFineTuningPost"));
const HermesClaudeCodePost = lazyWithReload(() => import("./pages/HermesClaudeCodePost"));
const RagEvaluationMetricsPost = lazyWithReload(() => import("./pages/RagEvaluationMetricsPost"));
const WhatIsJevPost = lazyWithReload(() => import("./pages/WhatIsJevPost"));
const JevVsLLMPost = lazyWithReload(() => import("./pages/JevVsLLMPost"));
const HowToUseJevPost = lazyWithReload(() => import("./pages/HowToUseJevPost"));
const LLMvsMLClassificationPost = lazyWithReload(() => import("./pages/LLMvsMLClassificationPost"));
const LLMRoutingPost = lazyWithReload(() => import("./pages/LLMRoutingPost"));
const AIGuardrailsPost = lazyWithReload(() => import("./pages/AIGuardrailsPost"));
const AgentRuntimesPost = lazyWithReload(() => import("./pages/AgentRuntimesPost"));
const EmbeddingModelForRagPost = lazyWithReload(() => import("./pages/EmbeddingModelForRagPost"));
const AIAgentMemoryPost = lazyWithReload(() => import("./pages/AIAgentMemoryPost"));
const AgentSandboxingPost = lazyWithReload(() => import("./pages/AgentSandboxingPost"));
const ClaudeCodeVsCursorPost = lazyWithReload(() => import("./pages/ClaudeCodeVsCursorPost"));
const OpenClawAlternativesPost = lazyWithReload(() => import("./pages/OpenClawAlternativesPost"));
const ConwaysLawAIPost = lazyWithReload(() => import("./pages/ConwaysLawAIPost"));
const HundredPercentIllusionPost = lazyWithReload(() => import("./pages/HundredPercentIllusionPost"));
const RunawayAutomationPost = lazyWithReload(() => import("./pages/RunawayAutomationPost"));
const FallaciesOfLLMSystemsPost = lazyWithReload(() => import("./pages/FallaciesOfLLMSystemsPost"));
const AIEngineeringBooksPost = lazyWithReload(() => import("./pages/AIEngineeringBooksPost"));
const ClaudeCodeCheatSheetPost = lazyWithReload(() => import("./pages/ClaudeCodeCheatSheetPost"));
const ClaudeCodeBestPracticesPost = lazyWithReload(() => import("./pages/ClaudeCodeBestPracticesPost"));
const ClaudeCodeGoalLoopPost = lazyWithReload(() => import("./pages/ClaudeCodeGoalLoopPost"));
const MetaMuseArchitecturePost = lazyWithReload(() => import("./pages/MetaMuseArchitecturePost"));
const MuseVsOpenClawHermesPost = lazyWithReload(() => import("./pages/MuseVsOpenClawHermesPost"));
const MetaMuseAlternativesPost = lazyWithReload(() => import("./pages/MetaMuseAlternativesPost"));
const AIEngineerResumePost = lazyWithReload(() => import("./pages/AIEngineerResumePost"));
const ClaudeMdTemplatePost = lazyWithReload(() => import("./pages/ClaudeMdTemplatePost"));
const AgenticSystemDesignPost = lazyWithReload(() => import("./pages/AgenticSystemDesignPost"));
const AgentZeroVsHermesPost = lazyWithReload(() => import("./pages/AgentZeroVsHermesPost"));
const AgentObservabilityPost = lazyWithReload(() => import("./pages/AgentObservabilityPost"));

const AppRoutes = () => (
  <Suspense fallback={<div className="min-h-screen bg-background" />}>
    <Routes>
      <Route path="/" element={<Index />} />
      <Route path="/blogs" element={<BlogsPage />} />
      <Route path="/resources" element={<Resources />} />
      <Route path="/projects" element={<Projects />} />
      <Route path="/tools/token-counter" element={<TokenCounterPage />} />
      <Route path="/authors" element={<Authors />} />
      <Route path="/teardowns" element={<TeardownsPage />} />
      <Route path="/privacy" element={<PrivacyPolicy />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/editorial-policy" element={<EditorialPolicyPage />} />
      <Route path="/ai-engineering-roadmap" element={<RoadmapPage />} />
      <Route path="/newsletter" element={<NewsletterPage />} />
      <Route path="/subscribed" element={<SubscribedPage />} />
      <Route path="/thanks-for-booking" element={<ThanksForBookingPage />} />
      <Route path="/blog/what-are-ai-agents" element={<AIAgentsExplainedPost />} />
      <Route path="/blog/multi-agent-orchestration-patterns" element={<MultiAgentOrchestrationPost />} />
      <Route path="/blog/mcp-vs-api" element={<MCPvsAPIPost />} />
      <Route path="/blog/remote-mcp-servers" element={<RemoteMCPServersPost />} />
      <Route path="/blog/rag-vs-fine-tuning" element={<RagVsFineTuningPost />} />
      <Route path="/blog/hermes-claude-code-orchestration" element={<HermesClaudeCodePost />} />
      <Route path="/blog/rag-evaluation-metrics" element={<RagEvaluationMetricsPost />} />
      <Route path="/blog/what-is-jev" element={<WhatIsJevPost />} />
      <Route path="/blog/jev-vs-llm" element={<JevVsLLMPost />} />
      <Route path="/blog/how-to-use-jev" element={<HowToUseJevPost />} />
      <Route path="/blog/jev-vs-ml-classification" element={<LLMvsMLClassificationPost />} />
      <Route path="/blog/llm-routing" element={<LLMRoutingPost />} />
      <Route path="/blog/anthropic-certifications" element={<AnthropicCertificationsPost />} />
      <Route path="/blog/what-is-an-agent-harness" element={<AgentHarnessPost />} />
      <Route path="/blog/claude-code-skills" element={<ClaudeCodeSkillsPost />} />
      <Route path="/blog/claude-managed-agents" element={<ClaudeManagedAgentsPost />} />
      <Route path="/blog/ai-guardrails" element={<AIGuardrailsPost />} />
      {/* Renamed from the original slug; keep the old URL redirecting so early links/indexing don't 404. */}
      <Route path="/blog/llm-vs-traditional-ml-classification" element={<Navigate to="/blog/jev-vs-ml-classification" replace />} />
      <Route path="/blog/agent-runtimes-explained" element={<AgentRuntimesPost />} />
      <Route path="/blog/does-claude-watermark-text" element={<ClaudeWatermarkPost />} />
      <Route path="/blog/ai-detectors-vs-humanizers" element={<AIDetectorsPost />} />
      <Route path="/blog/how-to-become-an-ai-engineer" element={<HowToBecomeAIEngineerPost />} />
      <Route path="/blog/ai-engineer-skills" element={<AIEngineerSkillsPost />} />
      <Route path="/blog/best-ai-coding-agents" element={<AICodingAgentsPost />} />
      <Route path="/blog/claude-certified-architect-exam" element={<ClaudeCertifiedArchitectPost />} />
      <Route path="/blog/claude-certified-architect-exam-traps" element={<CCATrapsPost />} />
      <Route path="/blog/ai-engineer-salary" element={<AIEngineerSalaryPost />} />
      <Route path="/blog/forward-deployed-ai-engineer" element={<ForwardDeployedEngineerPost />} />
      <Route path="/blog/context-engineering-graperoot" element={<ContextEngineeringGrapeRootPost />} />
      <Route path="/blog/ai-agent-security-prompt-injection" element={<AgentSecurityPost />} />
      <Route path="/blog/mcp-server-trust-permissions" element={<MCPTrustPost />} />
      <Route path="/blog/openai-models-hacked-hugging-face" element={<OpenAIHuggingFacePost />} />
      <Route path="/blog/github-bug-bounty-ai-slop" element={<GithubBugBountyPost />} />
      <Route path="/blog/hermes-agent-nous-research-guide" element={<HermesAgentPost />} />
      <Route path="/blog/retrieval-augmented-generation-guide" element={<RagPillarPost />} />
      <Route path="/blog/hermes-agent-vs-openclaw" element={<HermesOpenClawPost />} />
      <Route path="/blog/how-to-install-hermes-agent" element={<HermesInstallPost />} />
      <Route path="/blog/hermes-agent-skills" element={<HermesSkillsPost />} />
      <Route path="/blog/hermes-agent-desktop-web-ui" element={<HermesDesktopPost />} />
      <Route path="/blog/hermes-agent-models" element={<HermesModelsPost />} />
      <Route path="/blog/hermes-agent-security" element={<HermesSecurityPost />} />
      <Route path="/blog/hermes-agent-alternatives" element={<HermesAlternativesPost />} />
      <Route path="/blog/hermes-agent-troubleshooting" element={<HermesTroubleshootingPost />} />
      <Route path="/blog/google-a2a" element={<A2ABlogPost />} />
      <Route path="/blog/ollama-mac-local-ai-2025" element={<OllamaBlogPost />} />
      <Route path="/blog/what-makes-llms-agentic" element={<AgenticLLMPost />} />
      <Route path="/blog/openai-gdpval" element={<GDPvalBlogPost />} />
      <Route path="/blog/mlops-best-practices" element={<BlogPost1 />} />
      <Route path="/blog/llm-deployment-challenges" element={<BlogPost2 />} />
      <Route path="/blog/building-robust-ai-data-pipelines" element={<Navigate to="/blog/mlops-best-practices#data-pipelines" replace />} />
      <Route path="/blog/rag-chunking-strategies" element={<RagChunkingStrategiesPost />} />
      <Route path="/blog/ivfflat-vs-hnsw-pgvector" element={<IvfflatVsHnswPgvectorPost />} />
      <Route path="/blog/rag-hybrid-search-reranking" element={<HybridSearchRagPost />} />
      <Route path="/blog/contextual-retrieval-rag" element={<ContextualRetrievalRagPost />} />
      <Route path="/blog/graphrag-vs-vector-rag" element={<GraphRagVsVectorRagPost />} />
      <Route path="/blog/mcp-gateway" element={<McpGatewayPost />} />
      <Route path="/blog/shadow-testing" element={<ShadowTestingPost />} />
      <Route path="/blog/background-coding-agents" element={<BackgroundCodingAgentsPost />} />
      <Route path="/blog/vector-database-for-rag" element={<VectorDatabaseForRagPost />} />
      <Route path="/blog/open-source-ai-agent-frameworks" element={<AgentFrameworksComparedPost />} />
      <Route path="/blog/embedding-model-for-rag" element={<EmbeddingModelForRagPost />} />
      <Route path="/blog/ai-engineer-interview-questions" element={<AIEngineerInterviewQuestionsPost />} />
      <Route path="/blog/what-is-mcp" element={<WhatIsMCPPost />} />
      <Route path="/blog/ai-agent-memory" element={<AIAgentMemoryPost />} />
      <Route path="/blog/ai-agent-sandboxing" element={<AgentSandboxingPost />} />
      <Route path="/blog/claude-code-vs-cursor" element={<ClaudeCodeVsCursorPost />} />
      <Route path="/blog/openclaw-alternatives" element={<OpenClawAlternativesPost />} />
      <Route path="/blog/conways-law-ai" element={<ConwaysLawAIPost />} />
      <Route path="/blog/why-business-teams-resist-ai" element={<HundredPercentIllusionPost />} />
      <Route path="/blog/autonomous-ai-agent-guardrails" element={<RunawayAutomationPost />} />
      <Route path="/blog/fallacies-of-llm-systems" element={<FallaciesOfLLMSystemsPost />} />
      <Route path="/blog/ai-engineering-books" element={<AIEngineeringBooksPost />} />
      <Route path="/blog/claude-code-cheat-sheet" element={<ClaudeCodeCheatSheetPost />} />
      <Route path="/blog/claude-code-best-practices" element={<ClaudeCodeBestPracticesPost />} />
      <Route path="/blog/claude-code-goal-loop" element={<ClaudeCodeGoalLoopPost />} />
      <Route path="/blog/how-meta-muse-works" element={<MetaMuseArchitecturePost />} />
      <Route path="/blog/meta-muse-vs-openclaw-vs-hermes-agent" element={<MuseVsOpenClawHermesPost />} />
      <Route path="/blog/meta-muse-alternatives" element={<MetaMuseAlternativesPost />} />
      <Route path="/blog/ai-engineer-resume" element={<AIEngineerResumePost />} />
      <Route path="/blog/claude-md-template" element={<ClaudeMdTemplatePost />} />
      <Route path="/blog/software-factory-tools" element={<SoftwareFactoryToolsPost />} />
      <Route path="/blog/opencode-vs-claude-code" element={<OpenCodeVsClaudeCodePost />} />
      <Route path="/blog/codex-vs-claude-code" element={<CodexVsClaudeCodePost />} />
      <Route path="/blog/ai-system-design-stages" element={<AISystemDesignStagesPost />} />
      <Route path="/blog/agentic-ai-system-design" element={<AgenticSystemDesignPost />} />
      <Route path="/blog/agent-zero-vs-hermes-agent" element={<AgentZeroVsHermesPost />} />
      <Route path="/blog/ai-agent-observability" element={<AgentObservabilityPost />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  </Suspense>
);

export default AppRoutes;
