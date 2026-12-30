
"use client";

import Image from "next/image";
import { useEffect, useState, type FormEvent } from "react";

interface RequirementItem {
  text: string;
  evidence: string;
}

interface ClarificationQuestion {
  question: string;
  priority: string;
  reason: string;
}

interface Deliverable {
  name: string;
  description: string;
}

interface ProjectBrief {
  project_title: string;
  objective: string;
  target_users: string;
  scope: string[];
  assumptions: string[];
  constraints: string[];
  success_criteria: string[];
}

interface AnalysisResult {
  project_summary: string;
  requirements: {
    confirmed: RequirementItem[];
    unclear: RequirementItem[];
  };
  missing_information: string[];
  clarification_questions: ClarificationQuestion[];
  project_brief: ProjectBrief;
  deliverables: Deliverable[];
}

type RequirementFilter = "all" | "confirmed" | "unclear";
type PageView = "home" | "new" | "results" | "help" | "about";
type ToolSection = "requirements" | "deliverables" | "questions";

const developerRoles = ["coder", "developer", "designer", "engineer", "problem solver", "builder"];

interface NavigationItem {
  label: string;
  icon: string;
  page: PageView;
  section?: ToolSection;
}

interface NavigationGroup {
  heading: string;
  items: NavigationItem[];
}

const navigation: NavigationGroup[] = [
  {
    heading: "WORKSPACE",
    items: [
      { label: "Dashboard", icon: "⌂", page: "home" as PageView },
      { label: "New Analysis", icon: "+", page: "new" as PageView },
    ],
  },
  {
    heading: "TOOLS",
    items: [
      { label: "Requirement Analysis", icon: "◎", page: "results", section: "requirements" },
      { label: "Deliverables", icon: "☑", page: "results", section: "deliverables" },
      { label: "Clarification Questions", icon: "?", page: "results", section: "questions" },
    ],
  },
];

export default function Home() {
  const [page, setPage] = useState<PageView>("home");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [projectDescription, setProjectDescription] = useState("");
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<RequirementFilter>("all");
  const [completedDeliverables, setCompletedDeliverables] = useState<number[]>([]);
  const [copied, setCopied] = useState(false);
  const [activeTool, setActiveTool] = useState<ToolSection>("requirements");
  const [feedbackName, setFeedbackName] = useState("");
  const [feedbackEmail, setFeedbackEmail] = useState("");
  const [feedbackType, setFeedbackType] = useState("Suggestion");
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const [roleIndex, setRoleIndex] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setRoleIndex((current) => (current + 1) % developerRoles.length);
    }, 1900);
    return () => window.clearInterval(interval);
  }, []);

  function navigate(nextPage: PageView) {
    if (nextPage === "results" && !analysis) {
      setPage("new");
    } else {
      setPage(nextPage);
    }

    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function navigateToTool(section: ToolSection) {
    setMobileMenuOpen(false);

    if (!analysis) {
      setError("Please analyse a project before opening this section.");
      setPage("new");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setActiveTool(section);
    setPage("results");

    // Wait for the results view to render before scrolling to its section.
    window.setTimeout(() => {
      document.getElementById(`section-${section}`)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 100);
  }

  async function handleAnalyze() {
    if (projectDescription.trim().length < 20) {
      setError("Please enter at least 20 characters.");
      return;
    }

    setLoading(true);
    setError("");
    setAnalysis(null);
    setCompletedDeliverables([]);

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: projectDescription.trim() }),
      });

      if (!response.ok) {
        let message = "Analysis request failed.";

        try {
          const errorData = await response.json();
          message = errorData.detail || message;
        } catch {
          // Keep the default error.
        }

        throw new Error(message);
      }

      const data: AnalysisResult = await response.json();

      setAnalysis(data);
      setFilter("all");
      setActiveTool("requirements");
      setPage("results");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect to the backend. Check that FastAPI is running."
      );
    } finally {
      setLoading(false);
    }
  }

  function startNewAnalysis() {
    setAnalysis(null);
    setProjectDescription("");
    setError("");
    setCompletedDeliverables([]);
    setFilter("all");
    setActiveTool("requirements");
    setPage("new");
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function submitFeedback(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!feedbackMessage.trim()) return;

    const subject = encodeURIComponent(`BriefReady ${feedbackType}: ${feedbackName.trim() || "Website visitor"}`);
    const body = encodeURIComponent(
      `Name: ${feedbackName.trim() || "Not provided"}\nEmail: ${feedbackEmail.trim() || "Not provided"}\nCategory: ${feedbackType}\n\nMessage:\n${feedbackMessage.trim()}`
    );
    window.location.href = `mailto:gaurang2626@outlook.com?subject=${subject}&body=${body}`;
  }

  function toggleDeliverable(index: number) {
    setCompletedDeliverables((previous) =>
      previous.includes(index)
        ? previous.filter((item) => item !== index)
        : [...previous, index]
    );
  }

  async function copyAnalysis() {
    if (!analysis) return;

    const output = `
BRIEFREADY - PROJECT ANALYSIS

PROJECT SUMMARY
${analysis.project_summary}

CONFIRMED REQUIREMENTS
${analysis.requirements.confirmed
  .map((item, index) => `${index + 1}. ${item.text}\nEvidence: ${item.evidence}`)
  .join("\n\n")}

UNCLEAR REQUIREMENTS
${analysis.requirements.unclear
  .map((item, index) => `${index + 1}. ${item.text}\nEvidence: ${item.evidence}`)
  .join("\n\n")}

MISSING INFORMATION
${analysis.missing_information.map((item) => `- ${item}`).join("\n")}

CLARIFICATION QUESTIONS
${analysis.clarification_questions
  .map((item, index) =>
    `${index + 1}. ${item.question}\nPriority: ${item.priority}\nReason: ${item.reason}`)
  .join("\n\n")}

PROJECT BRIEF
Title: ${analysis.project_brief.project_title}

Objective: ${analysis.project_brief.objective}

Target Users: ${analysis.project_brief.target_users}

Scope:
${analysis.project_brief.scope.map((item) => `- ${item}`).join("\n")}

Assumptions:
${analysis.project_brief.assumptions.map((item) => `- ${item}`).join("\n")}

Constraints:
${analysis.project_brief.constraints.map((item) => `- ${item}`).join("\n")}

Success Criteria:
${analysis.project_brief.success_criteria.map((item) => `- ${item}`).join("\n")}

DELIVERABLES
${analysis.deliverables
  .map((item, index) => `${index + 1}. ${item.name}\n${item.description}`)
  .join("\n\n")}
`.trim();

    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Unable to copy. Please check clipboard permissions.");
    }
  }

  const confirmedCount = analysis?.requirements.confirmed.length ?? 0;
  const unclearCount = analysis?.requirements.unclear.length ?? 0;
  const missingCount = analysis?.missing_information.length ?? 0;
  const deliverableCount = analysis?.deliverables.length ?? 0;

  const visibleRequirements = [
    ...(filter === "all" || filter === "confirmed"
      ? analysis?.requirements.confirmed.map((item) => ({
          ...item,
          type: "confirmed" as const,
        })) ?? []
      : []),
    ...(filter === "all" || filter === "unclear"
      ? analysis?.requirements.unclear.map((item) => ({
          ...item,
          type: "unclear" as const,
        })) ?? []
      : []),
  ];

  const briefSections = analysis
    ? [
        { title: "Scope", items: analysis.project_brief.scope },
        { title: "Assumptions", items: analysis.project_brief.assumptions },
        { title: "Constraints", items: analysis.project_brief.constraints },
        { title: "Success Criteria", items: analysis.project_brief.success_criteria },
      ]
    : [];

  const completedCount = completedDeliverables.length;

  function SidebarContent() {
    return (
      <>
        <button
          onClick={() => navigate("home")}
          className="mb-10 flex items-center gap-3 text-left"
          aria-label="Go to BriefReady homepage"
        >
          <Image
            src="/BriefReady_Logo.svg"
            alt="BriefReady logo"
            width={42}
            height={42}
            priority
          />
          <span className="font-brand text-[30px] leading-none text-[#191919]">
            BriefReady<span className="text-[#a80000]">.</span>
          </span>
        </button>

        {navigation.map((group) => (
          <div key={group.heading} className="mb-8">
            <p className="mb-3 px-3 text-[11px] font-bold tracking-[0.15em] text-[#686963]">
              {group.heading}
            </p>

            <div className="space-y-1">
              {group.items.map((item) => {
                const active = item.section
                  ? page === "results" && activeTool === item.section
                  : page === item.page;

                return (
                  <button
                    key={item.label}
                    onClick={() =>
                      item.section
                        ? navigateToTool(item.section)
                        : navigate(item.page)
                    }
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition ${
                      active
                        ? "bg-[#eeeeeb] text-[#191919]"
                        : "text-[#454640] hover:bg-[#f4f4f1] hover:text-[#191919]"
                    }`}
                  >
                    <span className="w-5 text-center text-base">{item.icon}</span>
                    <span>{item.label}</span>
                    {active && (
                      <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#191919]" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        <div className="mb-8">
          <p className="mb-3 px-3 text-[11px] font-bold tracking-[0.15em] text-[#686963]">
            PREFERENCES
          </p>

          <button
            onClick={() => navigate("home")}
            className="w-full rounded-xl px-3 py-3 text-left text-sm font-medium text-[#454640] hover:bg-[#f4f4f1]"
          >
            ⚙ Settings
          </button>

          <button
            onClick={() => navigate("help")}
            className={`w-full rounded-xl px-3 py-3 text-left text-sm font-medium transition ${page === "help" ? "bg-[#eeeeeb] text-[#191919]" : "text-[#454640] hover:bg-[#f4f4f1]"}`}
          >
            ↗ Help & Documentation
          </button>

          <button
            onClick={() => navigate("about")}
            className={`w-full rounded-xl px-3 py-3 text-left text-sm font-medium transition ${page === "about" ? "bg-[#eeeeeb] text-[#191919]" : "text-[#454640] hover:bg-[#f4f4f1]"}`}
          >
            ◉ About the Developer
          </button>
        </div>

        <div className="mt-auto rounded-2xl border border-[#e8e8e3] bg-[#fafaf8] p-4">
          <p className="text-sm font-semibold text-[#252622]">
            Project clarity starts here.
          </p>
          <p className="mt-2 text-xs leading-5 text-[#555650]">
            Transform informal requests into structured project briefs.
          </p>
        </div>
      </>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8f8f6] text-[#191919]">
      <div className="flex min-h-screen">

        {/* Desktop sidebar */}
        <aside className="sticky top-0 hidden h-screen w-[260px] shrink-0 flex-col overflow-y-auto border-r border-[#e9e9e5] bg-white px-6 py-7 md:flex">
          <SidebarContent />
          <p className="mt-8 text-[11px] text-[#686963]">
            BriefReady · Personal Workspace
          </p>
        </aside>

        {/* Mobile navigation drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            <button
              aria-label="Close navigation"
              onClick={() => setMobileMenuOpen(false)}
              className="absolute inset-0 bg-black/40"
            />
            <aside className="relative flex h-full w-[285px] flex-col overflow-y-auto bg-white p-6 shadow-xl">
              <div className="mb-5 flex justify-end">
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg px-3 py-2 text-lg text-[#333]"
                  aria-label="Close menu"
                >
                  ×
                </button>
              </div>
              <SidebarContent />
            </aside>
          </div>
        )}

        <section className="min-w-0 flex-1">

          {/* Top bar */}
          <header className="sticky top-0 z-30 flex h-[70px] items-center justify-between border-b border-[#e9e9e5] bg-white/95 px-5 backdrop-blur md:px-9">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="rounded-lg border border-[#e5e5df] px-3 py-2 text-lg text-[#333] md:hidden"
                aria-label="Open navigation"
              >
                ☰
              </button>

              <button
                onClick={() => navigate("home")}
                className="text-sm text-[#555650] hover:text-[#191919]"
              >
                Workspace
              </button>

              <span className="text-[#b5b5ae]">/</span>
              <span className="text-sm font-medium text-[#33342f]">
                {page === "home"
                  ? "Dashboard"
                  : page === "new"
                  ? "New Analysis"
                  : page === "help"
                  ? "Help & Documentation"
                  : page === "about"
                  ? "About the Developer"
                  : activeTool === "requirements"
                  ? "Requirement Analysis"
                  : activeTool === "deliverables"
                  ? "Deliverables"
                  : "Clarification Questions"}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="hidden text-sm text-[#555650] sm:block">
                Personal Workspace
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#deded8] bg-white text-sm font-semibold text-[#333]">
                P
              </div>
            </div>
          </header>

          <div className="mx-auto max-w-[1240px] px-5 py-8 md:px-9 md:py-11">

            {/* HOMEPAGE */}
            {page === "home" && (
              <div className="space-y-9">
                <div className="flex flex-wrap items-end justify-between gap-5">
                  <div>
                    <p className="mb-3 text-[11px] font-bold tracking-[0.16em] text-[#686963]">
                      PERSONAL WORKSPACE
                    </p>
                    <h1 className="font-display text-4xl leading-tight text-[#191919] md:text-5xl">
                      Good to have you here.
                    </h1>
                    <p className="mt-3 max-w-xl text-sm leading-7 text-[#555650] md:text-base">
                      Bring clarity to your next project. Turn informal client
                      requests into structured, actionable briefs.
                    </p>
                  </div>

                  <button
                    onClick={startNewAnalysis}
                    className="rounded-xl bg-[#20211f] px-5 py-3 text-sm font-semibold text-white transition hover:bg-black"
                  >
                    + New Analysis
                  </button>
                </div>

                <div className="rounded-2xl border border-[#e7e7e1] bg-white p-6 md:p-8">
                  <div className="grid gap-8 md:grid-cols-[1.35fr_0.65fr] md:items-center">
                    <div>
                      <p className="text-xs font-bold tracking-[0.13em] text-[#686963]">
                        YOUR PROJECT CLARITY WORKSPACE
                      </p>
                      <h2 className="font-display mt-4 max-w-xl text-3xl leading-tight text-[#191919] md:text-4xl">
                        Start with a request. Finish with a clear brief.
                      </h2>
                      <p className="mt-4 max-w-lg text-sm leading-7 text-[#555650]">
                        Identify confirmed requirements, uncover missing
                        information and prepare the right questions before
                        development begins.
                      </p>
                      <button
                        onClick={startNewAnalysis}
                        className="mt-6 rounded-xl bg-[#20211f] px-5 py-3 text-sm font-semibold text-white hover:bg-black"
                      >
                        Analyse a project →
                      </button>
                    </div>

                    <div className="rounded-2xl border border-[#ededE8] bg-[#fafaf8] p-5">
                      <p className="text-xs font-bold tracking-wider text-[#686963]">
                        HOW IT WORKS
                      </p>
                      {[
                        ["01", "Paste the request", "Start with the client's original words."],
                        ["02", "Review requirements", "Separate confirmed, unclear and missing details."],
                        ["03", "Create the brief", "Get questions and actionable deliverables."],
                      ].map(([number, title, description]) => (
                        <div key={number} className="mt-5 flex gap-4">
                          <span className="text-sm font-semibold text-[#a80000]">
                            {number}
                          </span>
                          <div>
                            <p className="text-sm font-semibold text-[#252622]">
                              {title}
                            </p>
                            <p className="mt-1 text-xs leading-5 text-[#555650]">
                              {description}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <div className="mb-4">
                    <h2 className="font-display text-2xl text-[#191919]">
                      Workspace overview
                    </h2>
                    <p className="mt-1 text-sm text-[#555650]">
                      Your current workspace status.
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {[
                      {
                        title: "New Analysis",
                        description: "Analyse a client request and generate a project brief.",
                        icon: "+",
                        action: startNewAnalysis,
                      },
                      {
                        title: "Requirement Analysis",
                        description: "Review confirmed and unclear requirements from an analysis.",
                        icon: "◎",
                        action: () => navigate("results"),
                      },
                      {
                        title: "Deliverables",
                        description: "Review and track the deliverables from your current analysis.",
                        icon: "☑",
                        action: () => navigate("results"),
                      },
                    ].map((item) => (
                      <button
                        key={item.title}
                        onClick={item.action}
                        className="rounded-2xl border border-[#e7e7e1] bg-white p-5 text-left transition hover:border-[#c9c9c1] hover:shadow-sm"
                      >
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f0f0ed] text-xl text-[#292a26]">
                          {item.icon}
                        </span>
                        <h3 className="mt-5 text-sm font-semibold text-[#252622]">
                          {item.title}
                        </h3>
                        <p className="mt-2 text-sm leading-6 text-[#555650]">
                          {item.description}
                        </p>
                        <span className="mt-5 inline-block text-xs font-semibold text-[#33342f]">
                          Open workspace →
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-[#e7e7e1] bg-white p-6">
                  <h2 className="font-display text-2xl text-[#191919]">
                    Getting started
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-[#555650]">
                    You have not created a persistent project history yet.
                    Start a new analysis to explore the core BriefReady workflow.
                  </p>
                  <button
                    onClick={startNewAnalysis}
                    className="mt-5 text-sm font-semibold text-[#252622] underline underline-offset-4"
                  >
                    Create your first analysis
                  </button>
                </div>
              </div>
            )}

            {/* NEW ANALYSIS */}
            {page === "new" && (
              <div className="mx-auto max-w-[930px]">
                <p className="text-[11px] font-bold tracking-[0.16em] text-[#686963]">
                  PROJECT WORKSPACE
                </p>
                <h1 className="font-display mt-3 text-4xl leading-tight text-[#191919] md:text-5xl">
                  New Analysis
                </h1>
                <p className="mt-3 text-sm leading-7 text-[#555650] md:text-base">
                  Turn an informal project request into a clear, actionable brief.
                </p>

                <div className="mt-9 rounded-2xl border border-[#e7e7e1] bg-white p-6 shadow-sm md:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <label
                        htmlFor="project-description"
                        className="text-base font-semibold text-[#252622]"
                      >
                        Project Description
                      </label>
                      <p className="mt-2 text-sm text-[#555650]">
                        Paste the client's original request. More context helps
                        produce a better brief.
                      </p>
                    </div>
                    <span className="rounded-lg border border-[#e7e7e1] px-3 py-1.5 text-[11px] font-semibold text-[#555650]">
                      INPUT
                    </span>
                  </div>

                  <textarea
                    id="project-description"
                    value={projectDescription}
                    onChange={(e) =>
                      setProjectDescription(e.target.value.slice(0, 12000))
                    }
                    placeholder="Example: I need a modern website for my clothing business. It should have product listings, a shopping cart and payment functionality. Make it mobile friendly and deliver it as soon as possible..."
                    className="mt-6 min-h-[230px] w-full resize-y rounded-xl border border-[#dcdcd5] bg-[#fbfbfa] p-5 text-sm leading-7 text-[#252622] outline-none placeholder:text-[#777873] focus:border-[#777873] focus:ring-2 focus:ring-[#e8e8e3]"
                  />

                  <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs text-[#555650]">
                    <span>{projectDescription.length.toLocaleString()}/12,000 characters</span>
                    <span>Minimum 20 characters</span>
                  </div>

                  {error && (
                    <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-800">
                      {error}
                    </div>
                  )}

                  {loading && (
                    <div className="mt-5 rounded-xl border border-[#e5e5df] bg-[#fafaf8] p-4 text-sm text-[#33342f]">
                      <span className="mr-3 inline-block h-4 w-4 animate-spin rounded-full border-2 border-[#bcbcb4] border-t-[#20211f] align-middle" />
                      Analysing your project request. This may take a few moments...
                    </div>
                  )}

                  <div className="mt-6 flex flex-col justify-between gap-5 border-t border-[#ededE8] pt-6 sm:flex-row sm:items-center">
                    <p className="max-w-md text-xs leading-6 text-[#555650]">
                      Your request will be analysed to identify confirmed
                      requirements, unclear details and missing information.
                    </p>
                    <button
                      onClick={handleAnalyze}
                      disabled={loading || projectDescription.trim().length < 20}
                      className="shrink-0 rounded-xl bg-[#20211f] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-black disabled:cursor-not-allowed disabled:bg-[#a6a69f]"
                    >
                      {loading ? "Analysing..." : "Analyse Project ↗"}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* HELP & DOCUMENTATION */}
            {page === "help" && (
              <div className="mx-auto max-w-[1040px] space-y-8">
                <div>
                  <p className="text-[11px] font-bold tracking-[0.16em] text-[#686963]">SUPPORT & COMMUNITY</p>
                  <h1 className="font-display mt-3 text-4xl leading-tight text-[#191919] md:text-5xl">Help & Documentation</h1>
                  <p className="mt-3 max-w-2xl text-sm leading-7 text-[#555650]">Find your way around BriefReady, share feedback or help improve the project.</p>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <section className="rounded-2xl border border-[#e7e7e1] bg-white p-6">
                    <p className="text-[11px] font-bold tracking-[0.14em] text-[#686963]">GETTING STARTED</p>
                    <h2 className="font-display mt-3 text-2xl text-[#191919]">Using BriefReady</h2>
                    <ol className="mt-5 space-y-4 text-sm leading-6 text-[#4c4d47]">
                      <li><strong className="text-[#20211f]">01 · Add a request.</strong><br />Paste the client's original project description into New Analysis.</li>
                      <li><strong className="text-[#20211f]">02 · Review the findings.</strong><br />Check confirmed and unclear requirements, evidence and missing information.</li>
                      <li><strong className="text-[#20211f]">03 · Prepare the brief.</strong><br />Review clarification questions and deliverables, then export the analysis as a PDF.</li>
                    </ol>
                  </section>

                  <section className="rounded-2xl border border-[#e7e7e1] bg-white p-6">
                    <p className="text-[11px] font-bold tracking-[0.14em] text-[#686963]">OPEN SOURCE</p>
                    <h2 className="font-display mt-3 text-2xl text-[#191919]">Build with us.</h2>
                    <p className="mt-3 text-sm leading-7 text-[#555650]">BriefReady is on GitHub. Explore the code, report an issue or contribute an improvement.</p>
                    <a href="https://github.com/Gaurang-codes/BriefReady" target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#20211f] px-5 py-3 text-sm font-semibold text-white transition hover:bg-black">View GitHub repository ↗</a>
                    <p className="mt-4 text-xs leading-5 text-[#686963]">Contributions are welcome through GitHub issues and pull requests. Please include a clear description of the change.</p>
                  </section>
                </div>

                <section className="rounded-2xl border border-[#e7e7e1] bg-white p-6 md:p-8">
                  <div className="max-w-2xl">
                    <p className="text-[11px] font-bold tracking-[0.14em] text-[#686963]">CONTACT & FEEDBACK</p>
                    <h2 className="font-display mt-3 text-2xl text-[#191919] md:text-3xl">Something on your mind?</h2>
                    <p className="mt-2 text-sm leading-7 text-[#555650]">Report a bug, share a concern or suggest a feature. Your feedback helps make BriefReady better.</p>
                  </div>
                  <form onSubmit={submitFeedback} className="mt-7 grid gap-5 md:grid-cols-2">
                    <label className="block text-sm font-medium text-[#33342f]">Name <span className="font-normal text-[#888981]">(optional)</span>
                      <input value={feedbackName} onChange={(e) => setFeedbackName(e.target.value)} className="mt-2 w-full rounded-xl border border-[#dcdcd5] bg-[#fbfbfa] px-4 py-3 text-sm outline-none focus:border-[#777873]" placeholder="Your name" />
                    </label>
                    <label className="block text-sm font-medium text-[#33342f]">Email <span className="font-normal text-[#888981]">(optional)</span>
                      <input type="email" value={feedbackEmail} onChange={(e) => setFeedbackEmail(e.target.value)} className="mt-2 w-full rounded-xl border border-[#dcdcd5] bg-[#fbfbfa] px-4 py-3 text-sm outline-none focus:border-[#777873]" placeholder="you@example.com" />
                    </label>
                    <label className="block text-sm font-medium text-[#33342f] md:col-span-2">What is this about?
                      <select value={feedbackType} onChange={(e) => setFeedbackType(e.target.value)} className="mt-2 w-full rounded-xl border border-[#dcdcd5] bg-[#fbfbfa] px-4 py-3 text-sm outline-none focus:border-[#777873]">
                        <option>Suggestion</option><option>Bug report</option><option>Question</option><option>Other concern</option>
                      </select>
                    </label>
                    <label className="block text-sm font-medium text-[#33342f] md:col-span-2">Message
                      <textarea required minLength={5} value={feedbackMessage} onChange={(e) => setFeedbackMessage(e.target.value)} rows={5} className="mt-2 w-full resize-y rounded-xl border border-[#dcdcd5] bg-[#fbfbfa] px-4 py-3 text-sm leading-6 outline-none focus:border-[#777873]" placeholder="Tell me what happened or what you'd like to see..." />
                    </label>
                    <div className="flex flex-wrap items-center justify-between gap-3 md:col-span-2">
                      <p className="max-w-lg text-xs leading-5 text-[#686963]">This opens your email app with the message prepared for Gaurang. You can review it before sending.</p>
                      <button type="submit" className="rounded-xl bg-[#20211f] px-5 py-3 text-sm font-semibold text-white transition hover:bg-black">Send feedback ↗</button>
                    </div>
                  </form>
                </section>
              </div>
            )}

            {/* ABOUT THE DEVELOPER */}
            {page === "about" && (
              <div className="mx-auto flex min-h-[65vh] max-w-[1040px] flex-col justify-center py-8">
                <p className="text-[11px] font-bold tracking-[0.16em] text-[#686963]">A LITTLE ABOUT THE PERSON BEHIND BRIEFREADY</p>
                <h1 className="font-display mt-5 text-5xl leading-tight text-[#191919] md:text-7xl">Hey, I am Gaurang.</h1>
                <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-2xl text-[#777873] md:text-4xl">
                  <span>I am a</span>
                  <span key={roleIndex} className="developer-role font-display inline-block text-[#191919]">{developerRoles[roleIndex]}<span className="text-[#a80000]">.</span></span>
                </div>
                <p className="mt-8 max-w-2xl text-base leading-8 text-[#555650]">I am a Computer Science undergraduate at Harcourt Butler Technical University, interested in building practical software and exploring ideas across development and design.</p>
                <div className="mt-8 flex flex-wrap gap-2">
                  {["C++", "Python", "JavaScript", "React", "SQL", "UI/UX"].map((skill) => <span key={skill} className="rounded-full border border-[#deded8] bg-white px-3 py-1.5 text-xs font-medium text-[#454640]">{skill}</span>)}
                </div>
                <div className="mt-10 flex flex-wrap items-center gap-5 border-t border-[#e5e5df] pt-6 text-sm font-semibold text-[#292a26]">
                  <a href="https://github.com/Gaurang-codes" target="_blank" rel="noreferrer" className="hover:underline">GitHub ↗</a>
                  <a href="https://www.linkedin.com/in/gaurangs26/" target="_blank" rel="noreferrer" className="hover:underline">LinkedIn ↗</a>
                  <a href="mailto:gaurang2626@outlook.com" className="hover:underline">Get in touch ↗</a>
                </div>
                <p className="mt-8 text-xs text-[#85867f]">BriefReady is a small step in my journey of learning, building and improving.</p>
              </div>
            )}

            {/* ANALYSIS RESULTS */}
            {page === "results" && analysis && (
              <div id="analysis-results" className="space-y-7">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-bold tracking-[0.16em] text-[#686963]">
                      PROJECT WORKSPACE
                    </p>
                    <h1 className="font-display mt-3 text-4xl leading-tight text-[#191919] md:text-5xl">
                      Analysis Overview
                    </h1>
                    <p className="mt-2 text-sm text-[#555650]">
                      Review the extracted requirements and structured project brief.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-3 print:hidden">
                    <button
                      onClick={() => window.print()}
                      className="rounded-xl border border-[#dcdcd5] bg-white px-5 py-3 text-sm font-semibold text-[#33342f] transition hover:bg-[#f1f1ed]"
                      title="Open the print dialog and choose Save as PDF"
                    >
                      ↓ Download PDF
                    </button>
                    <button
                      onClick={startNewAnalysis}
                      className="rounded-xl bg-[#20211f] px-5 py-3 text-sm font-semibold text-white hover:bg-black"
                    >
                      + New Analysis
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
                  {[
                    { label: "Confirmed", count: confirmedCount, note: "Requirements identified", color: "text-[#27845b]" },
                    { label: "Unclear", count: unclearCount, note: "Need clarification", color: "text-[#a56b16]" },
                    { label: "Missing", count: missingCount, note: "Information gaps", color: "text-[#bd4545]" },
                    { label: "Deliverables", count: deliverableCount, note: "Items identified", color: "text-[#252622]" },
                  ].map((item) => (
                    <div key={item.label} className="rounded-2xl border border-[#e7e7e1] bg-white p-5">
                      <p className="text-sm font-medium text-[#555650]">{item.label}</p>
                      <p className={`mt-3 text-3xl font-bold ${item.color}`}>{item.count}</p>
                      <p className="mt-2 text-xs text-[#555650]">{item.note}</p>
                    </div>
                  ))}
                </div>

                <section className="rounded-2xl border border-[#e7e7e1] bg-white p-6">
                  <h2 className="font-display text-2xl text-[#252622]">
                    Project Summary
                  </h2>
                  <p className="mt-4 text-sm leading-7 text-[#44453f]">
                    {analysis.project_summary}
                  </p>
                </section>

                <section id="section-requirements" className="scroll-mt-24 rounded-2xl border border-[#e7e7e1] bg-white p-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h2 className="font-display text-2xl text-[#252622]">
                        Requirement Analysis
                      </h2>
                      <p className="mt-1 text-sm text-[#555650]">
                        Each requirement is classified based on the original request.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1 rounded-xl border border-[#e7e7e1] bg-[#fafaf8] p-1">
                      {(["all", "confirmed", "unclear"] as RequirementFilter[]).map((item) => (
                        <button
                          key={item}
                          onClick={() => setFilter(item)}
                          className={`rounded-lg px-3 py-2 text-xs font-semibold capitalize ${
                            filter === item
                              ? "bg-white text-[#191919] shadow-sm"
                              : "text-[#555650] hover:text-[#191919]"
                          }`}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 space-y-3">
                    {visibleRequirements.length === 0 ? (
                      <p className="text-sm text-[#555650]">No requirements in this category.</p>
                    ) : (
                      visibleRequirements.map((item, index) => (
                        <div key={`${item.type}-${index}`} className="rounded-xl border border-[#e9e9e5] p-5">
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <p className="text-sm font-semibold leading-6 text-[#252622]">{item.text}</p>
                            <span className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                              item.type === "confirmed"
                                ? "bg-[#eaf5ef] text-[#216b49]"
                                : "bg-[#fbf2e3] text-[#875a16]"
                            }`}>
                              {item.type === "confirmed" ? "Confirmed" : "Unclear"}
                            </span>
                          </div>
                          {item.evidence && (
                            <div className="mt-4 border-l-2 border-[#c9c9c1] pl-4">
                              <p className="text-[10px] font-bold tracking-wider text-[#555650]">SOURCE EVIDENCE</p>
                              <p className="mt-2 text-sm leading-6 text-[#44453f]">“{item.evidence}”</p>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </section>

                <section className="rounded-2xl border border-[#e7e7e1] bg-white p-6">
                  <h2 className="font-display text-2xl text-[#252622]">
                    Missing Information
                  </h2>
                  <p className="mt-1 text-sm text-[#555650]">
                    Details that were not provided in the original request.
                  </p>
                  {analysis.missing_information.length === 0 ? (
                    <p className="mt-4 text-sm text-[#555650]">No missing information was identified.</p>
                  ) : (
                    <ul className="mt-5 space-y-3">
                      {analysis.missing_information.map((item, index) => (
                        <li key={index} className="flex items-start gap-3 text-sm leading-6 text-[#44453f]">
                          <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#bd4545]" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                <section id="section-questions" className="scroll-mt-24 rounded-2xl border border-[#e7e7e1] bg-white p-6">
                  <h2 className="font-display text-2xl text-[#252622]">
                    Clarification Questions
                  </h2>
                  <p className="mt-1 text-sm text-[#555650]">
                    Prioritised questions to resolve project ambiguity.
                  </p>
                  <div className="mt-5 space-y-3">
                    {analysis.clarification_questions.length === 0 ? (
                      <p className="text-sm text-[#555650]">No clarification questions were generated.</p>
                    ) : (
                      analysis.clarification_questions.map((item, index) => (
                        <div key={index} className="rounded-xl border border-[#e9e9e5] p-5">
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <p className="flex-1 text-sm font-semibold leading-6 text-[#252622]">
                              <span className="mr-3 text-[#777873]">{String(index + 1).padStart(2, "0")}</span>
                              {item.question}
                            </p>
                            <span className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                              item.priority.toLowerCase() === "high"
                                ? "bg-[#faeeee] text-[#a33f3f]"
                                : item.priority.toLowerCase() === "medium"
                                ? "bg-[#fbf2e3] text-[#875a16]"
                                : "bg-[#f0f0ed] text-[#555650]"
                            }`}>
                              {item.priority} priority
                            </span>
                          </div>
                          <p className="mt-3 text-sm leading-6 text-[#44453f]">
                            <strong className="text-[#33342f]">Why it matters:</strong> {item.reason}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </section>

                <section className="rounded-2xl border border-[#e7e7e1] bg-white p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ededE8] pb-5">
                    <div>
                      <h2 className="font-display text-2xl text-[#252622]">
                        Structured Project Brief
                      </h2>
                      <p className="mt-1 text-sm text-[#555650]">
                        A consolidated view of the project requirements.
                      </p>
                    </div>
                    <span className="rounded-lg border border-[#e7e7e1] px-3 py-1.5 text-[10px] font-semibold text-[#555650]">
                      GENERATED BRIEF
                    </span>
                  </div>

                  <div className="mt-6 space-y-6">
                    {[
                      { title: "Project Title", value: analysis.project_brief.project_title },
                      { title: "Objective", value: analysis.project_brief.objective },
                      { title: "Target Users", value: analysis.project_brief.target_users },
                    ].map((item) => (
                      <div key={item.title}>
                        <h3 className="text-sm font-semibold text-[#33342f]">{item.title}</h3>
                        <p className="mt-2 text-sm leading-7 text-[#44453f]">{item.value || "To be confirmed."}</p>
                      </div>
                    ))}

                    {briefSections.map((section) => (
                      <div key={section.title}>
                        <h3 className="text-sm font-semibold text-[#33342f]">{section.title}</h3>
                        {section.items.length === 0 ? (
                          <p className="mt-2 text-sm text-[#555650]">Not specified.</p>
                        ) : (
                          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-[#44453f]">
                            {section.items.map((item, index) => <li key={index}>{item}</li>)}
                          </ul>
                        )}
                      </div>
                    ))}

                    <div className="border-t border-[#ededE8] pt-6">
                      <h3 className="text-sm font-semibold text-[#33342f]">Confirmed Requirements</h3>
                      {analysis.requirements.confirmed.length === 0 ? (
                        <p className="mt-2 text-sm text-[#555650]">No confirmed requirements identified.</p>
                      ) : (
                        <ul className="mt-3 list-disc space-y-3 pl-5 text-sm leading-6 text-[#44453f]">
                          {analysis.requirements.confirmed.map((item, index) => (
                            <li key={index}>
                              <span className="font-medium">{item.text}</span>
                              {item.evidence && <p className="mt-1 text-xs leading-5 text-[#686963]">Source evidence: “{item.evidence}”</p>}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="border-t border-[#ededE8] pt-6">
                      <h3 className="text-sm font-semibold text-[#33342f]">Requirements Requiring Clarification</h3>
                      {analysis.requirements.unclear.length === 0 ? (
                        <p className="mt-2 text-sm text-[#555650]">No unclear requirements identified.</p>
                      ) : (
                        <ul className="mt-3 list-disc space-y-3 pl-5 text-sm leading-6 text-[#44453f]">
                          {analysis.requirements.unclear.map((item, index) => (
                            <li key={index}>
                              <span className="font-medium">{item.text}</span>
                              {item.evidence && <p className="mt-1 text-xs leading-5 text-[#686963]">Source evidence: “{item.evidence}”</p>}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="border-t border-[#ededE8] pt-6">
                      <h3 className="text-sm font-semibold text-[#33342f]">Missing Information</h3>
                      {analysis.missing_information.length === 0 ? (
                        <p className="mt-2 text-sm text-[#555650]">No additional information gaps identified.</p>
                      ) : (
                        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-[#44453f]">
                          {analysis.missing_information.map((item, index) => <li key={index}>{item}</li>)}
                        </ul>
                      )}
                    </div>
                  </div>
                </section>

                <section id="section-deliverables" className="scroll-mt-24 rounded-2xl border border-[#e7e7e1] bg-white p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="font-display text-2xl text-[#252622]">
                        Deliverables Checklist
                      </h2>
                      <p className="mt-1 text-sm text-[#555650]">
                        Track the completion of identified project deliverables.
                      </p>
                    </div>
                    <span className="text-sm font-medium text-[#44453f]">
                      {completedCount} / {deliverableCount} completed
                    </span>
                  </div>

                  <div className="mt-5 h-2 overflow-hidden rounded-full bg-[#ededE8]">
                    <div
                      className="h-full rounded-full bg-[#27845b] transition-all"
                      style={{
                        width: `${deliverableCount ? (completedCount / deliverableCount) * 100 : 0}%`,
                      }}
                    />
                  </div>

                  <div className="mt-5 space-y-3">
                    {analysis.deliverables.length === 0 ? (
                      <p className="text-sm text-[#555650]">No deliverables were generated.</p>
                    ) : (
                      analysis.deliverables.map((item, index) => (
                        <label key={index} className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#e9e9e5] p-4 hover:bg-[#fafaf8]">
                          <input
                            type="checkbox"
                            checked={completedDeliverables.includes(index)}
                            onChange={() => toggleDeliverable(index)}
                            className="mt-1 h-4 w-4 accent-[#27845b]"
                          />
                          <div>
                            <p className={`text-sm font-semibold ${
                              completedDeliverables.includes(index)
                                ? "text-[#777873] line-through"
                                : "text-[#252622]"
                            }`}>
                              {item.name}
                            </p>
                            <p className="mt-1 text-sm leading-6 text-[#44453f]">{item.description}</p>
                          </div>
                        </label>
                      ))
                    )}
                  </div>
                </section>

                <div className="flex flex-wrap justify-between gap-3 pb-10">
                  <button
                    onClick={() => navigate("new")}
                    className="rounded-xl border border-[#dcdcd5] bg-white px-5 py-3 text-sm font-semibold text-[#33342f] hover:bg-[#f5f5f2]"
                  >
                    ← New Analysis
                  </button>
                  <div className="flex flex-wrap gap-3 print:hidden">
                    <button
                      onClick={() => window.print()}
                      className="rounded-xl border border-[#dcdcd5] bg-white px-5 py-3 text-sm font-semibold text-[#33342f] hover:bg-[#f5f5f2]"
                    >
                      ↓ Download PDF
                    </button>
                    <button
                      onClick={copyAnalysis}
                      className="rounded-xl bg-[#20211f] px-5 py-3 text-sm font-semibold text-white hover:bg-black"
                    >
                      {copied ? "✓ Copied to Clipboard" : "Copy Full Analysis ↗"}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Empty state if results page has no analysis */}
            {page === "results" && !analysis && (
              <div className="mx-auto max-w-xl rounded-2xl border border-[#e7e7e1] bg-white p-8 text-center">
                <h1 className="font-display text-3xl text-[#191919]">
                  No analysis yet
                </h1>
                <p className="mt-3 text-sm leading-6 text-[#555650]">
                  Start a new analysis to see your project requirements and brief here.
                </p>
                <button
                  onClick={startNewAnalysis}
                  className="mt-6 rounded-xl bg-[#20211f] px-5 py-3 text-sm font-semibold text-white"
                >
                  + New Analysis
                </button>
              </div>
            )}

            <footer className="mt-12 border-t border-[#e5e5df] py-6">
              <div className="flex flex-wrap justify-between gap-3 text-xs text-[#686963]">
                <span>BriefReady · Project Clarity Workspace</span>
                <span className="flex gap-4"><button onClick={() => navigate("help")} className="hover:text-[#191919]">Help</button><button onClick={() => navigate("about")} className="hover:text-[#191919]">About</button><a href="https://github.com/Gaurang-codes/BriefReady" target="_blank" rel="noreferrer" className="hover:text-[#191919]">GitHub ↗</a></span>
              </div>
            </footer>
          </div>
        </section>
      </div>
      <style jsx global>{`
        @keyframes role-enter {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .developer-role { animation: role-enter 320ms ease-out; }
        @media (prefers-reduced-motion: reduce) {
          .developer-role { animation: none; }
        }
        @media print {
          @page { size: A4; margin: 14mm; }
          html, body { background: #ffffff !important; }
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          aside, header, footer, button, .print\:hidden { display: none !important; }
          main, main > div, main section { background: #ffffff !important; }
          #analysis-results { width: 100% !important; max-width: none !important; }
          #analysis-results > section,
          #analysis-results > div > section { break-inside: avoid-page; box-shadow: none !important; }
          #analysis-results { padding: 0 !important; }
        }
      `}</style>
    </main>
  );
}
