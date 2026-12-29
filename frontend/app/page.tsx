
"use client";

import { useState } from "react";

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

export default function Home() {
  const [projectDescription, setProjectDescription] = useState("");
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<RequirementFilter>("all");
  const [completedDeliverables, setCompletedDeliverables] = useState<number[]>([]);
  const [copied, setCopied] = useState(false);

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
      const response = await fetch("http://127.0.0.1:8000/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          description: projectDescription.trim(),
        }),
      });

      if (!response.ok) {
        let message = "Analysis request failed.";

        try {
          const errorData = await response.json();
          message = errorData.detail || message;
        } catch {
          // Keep the default error message.
        }

        throw new Error(message);
      }

      const data: AnalysisResult = await response.json();

      setAnalysis(data);
      setFilter("all");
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
    window.scrollTo({ top: 0, behavior: "smooth" });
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

    const text = `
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
  .map(
    (item, index) =>
      `${index + 1}. ${item.question}\nPriority: ${item.priority}\nReason: ${item.reason}`
  )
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
      await navigator.clipboard.writeText(text);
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

  const briefSections: { title: string; items: string[] }[] = analysis
    ? [
        { title: "Scope", items: analysis.project_brief.scope },
        { title: "Assumptions", items: analysis.project_brief.assumptions },
        { title: "Constraints", items: analysis.project_brief.constraints },
        {
          title: "Success Criteria",
          items: analysis.project_brief.success_criteria,
        },
      ]
    : [];

  return (
    <main className="min-h-screen bg-[#f7f8fc] text-slate-900">
      <div className="flex min-h-screen">

        {/* Sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white p-6 md:block">
          <h1 className="text-2xl font-bold text-indigo-600">
            BriefReady.
          </h1>

          <p className="mt-1 text-xs text-slate-400">
            Project clarity starts here
          </p>

          <p className="mb-3 mt-12 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Workspace
          </p>

          <button
            onClick={startNewAnalysis}
            className="w-full rounded-xl bg-indigo-50 px-4 py-3 text-left font-medium text-indigo-700 transition hover:bg-indigo-100"
          >
            ✦ New Analysis
          </button>

          <button
            onClick={() =>
              document
                .getElementById("analysis-results")
                ?.scrollIntoView({ behavior: "smooth" })
            }
            disabled={!analysis}
            className="mt-3 w-full rounded-xl px-4 py-3 text-left text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            ◷ Current Analysis
          </button>

          <div className="mt-16 rounded-xl bg-slate-50 p-4">
            <h3 className="text-sm font-semibold">
              Need better briefs?
            </h3>
            <p className="mt-2 text-xs leading-5 text-slate-500">
              Turn unclear project requests into actionable requirements.
            </p>
          </div>

          <div className="mt-8 text-xs text-slate-400">
            BriefReady MVP
          </div>
        </aside>

        {/* Main Content */}
        <section className="min-w-0 flex-1 px-5 py-7 md:px-10 lg:px-14">

          {/* Header */}
          <header className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm text-slate-400">
                Workspace / New Analysis
              </p>
              <h2 className="mt-2 text-2xl font-bold">
                Project Analysis
              </h2>
            </div>

            <div className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm">
              Personal Workspace
            </div>
          </header>

          {/* Input Section */}
          <div className="mx-auto mt-12 max-w-5xl">

            {!analysis && (
              <>
                <div className="text-center">
                  <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-2xl text-indigo-600">
                    ✦
                  </div>

                  <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
                    Turn ideas into clear project briefs.
                  </h1>

                  <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-500 md:text-base">
                    Transform informal client requests into structured,
                    actionable project requirements.
                  </p>
                </div>

                <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
                  <div className="flex items-center justify-between gap-3">
                    <label className="text-sm font-semibold">
                      Project Description
                    </label>
                    <span className="text-xs text-slate-400">
                      {projectDescription.length}/12000
                    </span>
                  </div>

                  <textarea
                    value={projectDescription}
                    onChange={(e) =>
                      setProjectDescription(e.target.value.slice(0, 12000))
                    }
                    placeholder="Example: I need a modern website for my clothing business. It should have product listings, a shopping cart and payment functionality. Make it mobile friendly and deliver it as soon as possible..."
                    className="mt-4 min-h-52 w-full resize-y rounded-xl border border-slate-200 bg-slate-50 p-5 text-sm leading-7 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                  />

                  <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <p className="text-xs text-slate-400">
                      Minimum 20 characters. Include as much context as possible.
                    </p>

                    <button
                      onClick={handleAnalyze}
                      disabled={loading || projectDescription.trim().length < 20}
                      className="rounded-xl bg-indigo-600 px-7 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {loading ? "Analysing..." : "✦ Analyze Project"}
                    </button>
                  </div>

                  {error && (
                    <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                      {error}
                    </div>
                  )}

                  {loading && (
                    <div className="mt-5 rounded-xl bg-indigo-50 p-4 text-sm text-indigo-700">
                      <div className="flex items-center gap-3">
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-300 border-t-indigo-700" />
                        Analysing your project request. This may take a few moments...
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Analysis Results */}
            {analysis && (
              <div id="analysis-results" className="space-y-7">

                {/* Results Heading */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-bold">
                      Analysis Results
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Your project requirements at a glance.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={copyAnalysis}
                      className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium transition hover:bg-slate-50"
                    >
                      {copied ? "✓ Copied" : "Copy Analysis"}
                    </button>

                    <button
                      onClick={startNewAnalysis}
                      className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium transition hover:bg-slate-50"
                    >
                      + New Analysis
                    </button>
                  </div>
                </div>

                {/* Statistics */}
                <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
                  <div className="rounded-2xl border border-slate-200 bg-white p-5">
                    <p className="text-sm text-slate-500">Confirmed</p>
                    <p className="mt-2 text-3xl font-bold text-green-600">
                      {confirmedCount}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-white p-5">
                    <p className="text-sm text-slate-500">Unclear</p>
                    <p className="mt-2 text-3xl font-bold text-amber-600">
                      {unclearCount}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-white p-5">
                    <p className="text-sm text-slate-500">Missing</p>
                    <p className="mt-2 text-3xl font-bold text-red-600">
                      {missingCount}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-white p-5">
                    <p className="text-sm text-slate-500">Deliverables</p>
                    <p className="mt-2 text-3xl font-bold text-indigo-600">
                      {deliverableCount}
                    </p>
                  </div>
                </div>

                {/* Project Summary */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6">
                  <h3 className="font-semibold">Project Summary</h3>
                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    {analysis.project_summary}
                  </p>
                </div>

                {/* Requirements */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <h3 className="text-lg font-semibold">
                      Requirement Analysis
                    </h3>

                    <div className="flex gap-2">
                      {(
                        ["all", "confirmed", "unclear"] as RequirementFilter[]
                      ).map((item) => (
                        <button
                          key={item}
                          onClick={() => setFilter(item)}
                          className={`rounded-lg px-3 py-2 text-xs font-medium capitalize transition ${
                            filter === item
                              ? "bg-indigo-600 text-white"
                              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                          }`}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>

                  {visibleRequirements.length === 0 ? (
                    <p className="mt-5 text-sm text-slate-500">
                      No requirements in this category.
                    </p>
                  ) : (
                    <div className="mt-5 space-y-4">
                      {visibleRequirements.map((item, index) => (
                        <div
                          key={`${item.type}-${index}`}
                          className={`rounded-xl p-5 ${
                            item.type === "confirmed"
                              ? "bg-green-50"
                              : "bg-amber-50"
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-sm font-semibold">
                              {item.text}
                            </p>

                            <span
                              className={`rounded-full px-3 py-1 text-xs font-medium ${
                                item.type === "confirmed"
                                  ? "bg-green-100 text-green-700"
                                  : "bg-amber-100 text-amber-700"
                              }`}
                            >
                              {item.type === "confirmed"
                                ? "Confirmed"
                                : "Unclear"}
                            </span>
                          </div>

                          {item.evidence && (
                            <p className="mt-3 text-xs leading-6 text-slate-500">
                              <strong>Evidence:</strong> "{item.evidence}"
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Missing Information */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6">
                  <h3 className="text-lg font-semibold">
                    Missing Information
                  </h3>

                  {analysis.missing_information.length === 0 ? (
                    <p className="mt-3 text-sm text-slate-500">
                      No missing information was identified.
                    </p>
                  ) : (
                    <ul className="mt-4 space-y-3">
                      {analysis.missing_information.map((item, index) => (
                        <li
                          key={index}
                          className="flex items-start gap-3 text-sm text-slate-600"
                        >
                          <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-red-500" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Clarification Questions */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6">
                  <h3 className="text-lg font-semibold">
                    Clarification Questions
                  </h3>

                  {analysis.clarification_questions.length === 0 ? (
                    <p className="mt-3 text-sm text-slate-500">
                      No clarification questions were generated.
                    </p>
                  ) : (
                    <div className="mt-4 space-y-4">
                      {analysis.clarification_questions.map((item, index) => (
                        <div
                          key={index}
                          className="rounded-xl border border-slate-200 p-4"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <p className="flex-1 text-sm font-semibold">
                              {index + 1}. {item.question}
                            </p>

                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                item.priority.toLowerCase() === "high"
                                  ? "bg-red-100 text-red-700"
                                  : item.priority.toLowerCase() === "medium"
                                  ? "bg-amber-100 text-amber-700"
                                  : "bg-slate-100 text-slate-600"
                              }`}
                            >
                              {item.priority}
                            </span>
                          </div>

                          <p className="mt-3 text-sm leading-6 text-slate-500">
                            <strong>Why it matters:</strong> {item.reason}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Structured Project Brief */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6">
                  <h3 className="text-lg font-semibold">
                    Structured Project Brief
                  </h3>

                  <div className="mt-6 space-y-6">
                    <div>
                      <h4 className="text-sm font-semibold text-slate-700">
                        Project Title
                      </h4>
                      <p className="mt-2 text-sm text-slate-600">
                        {analysis.project_brief.project_title}
                      </p>
                    </div>

                    <div>
                      <h4 className="text-sm font-semibold text-slate-700">
                        Objective
                      </h4>
                      <p className="mt-2 text-sm leading-7 text-slate-600">
                        {analysis.project_brief.objective}
                      </p>
                    </div>

                    <div>
                      <h4 className="text-sm font-semibold text-slate-700">
                        Target Users
                      </h4>
                      <p className="mt-2 text-sm leading-7 text-slate-600">
                        {analysis.project_brief.target_users}
                      </p>
                    </div>

                    {briefSections.map((section) => (
                      <div key={section.title}>
                        <h4 className="text-sm font-semibold text-slate-700">
                          {section.title}
                        </h4>

                        {section.items.length === 0 ? (
                          <p className="mt-2 text-sm text-slate-400">
                            Not specified.
                          </p>
                        ) : (
                          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-600">
                            {section.items.map((item, index) => (
                              <li key={index}>{item}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Deliverables Checklist */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-lg font-semibold">
                      Deliverables Checklist
                    </h3>

                    <span className="text-xs font-medium text-slate-500">
                      {completedDeliverables.length} / {deliverableCount} completed
                    </span>
                  </div>

                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-indigo-600 transition-all"
                      style={{
                        width: `${
                          deliverableCount === 0
                            ? 0
                            : (completedDeliverables.length / deliverableCount) * 100
                        }%`,
                      }}
                    />
                  </div>

                  {analysis.deliverables.length === 0 ? (
                    <p className="mt-4 text-sm text-slate-500">
                      No deliverables were generated.
                    </p>
                  ) : (
                    <div className="mt-5 space-y-3">
                      {analysis.deliverables.map((item, index) => (
                        <label
                          key={index}
                          className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4 transition hover:bg-slate-50"
                        >
                          <input
                            type="checkbox"
                            checked={completedDeliverables.includes(index)}
                            onChange={() => toggleDeliverable(index)}
                            className="mt-1 h-4 w-4 accent-indigo-600"
                          />

                          <div className="min-w-0">
                            <p
                              className={`text-sm font-semibold ${
                                completedDeliverables.includes(index)
                                  ? "text-slate-400 line-through"
                                  : "text-slate-800"
                              }`}
                            >
                              {item.name}
                            </p>

                            <p className="mt-1 text-sm leading-6 text-slate-500">
                              {item.description}
                            </p>
                          </div>
                        </label>
                      ))}
                    </div>
                  )}
                </div>

                {/* Footer Action */}
                <div className="flex flex-wrap justify-between gap-3 pb-10">
                  <button
                    onClick={copyAnalysis}
                    className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold transition hover:bg-slate-50"
                  >
                    {copied ? "✓ Copied to Clipboard" : "Copy Full Analysis"}
                  </button>

                  <button
                    onClick={startNewAnalysis}
                    className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
                  >
                    + Start New Analysis
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
