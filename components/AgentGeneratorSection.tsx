import React from "react";
import Section from "@/components/Section";
import CopyIcon from "@/components/icons/CopyIcon";
import DownloadIcon from "@/components/icons/DownloadIcon";

const EXAMPLE_PROMPTS = [
  "Next.js app with pnpm, Tailwind, ESLint, and Vercel deploys",
  "Python data pipeline with pytest, ruff, and Airflow DAGs",
  "Rust CLI with cargo test, clippy, and release notes in PRs",
];

export default function AgentGeneratorSection() {
  const [prompt, setPrompt] = React.useState(EXAMPLE_PROMPTS[0]);
  const [markdown, setMarkdown] = React.useState("");
  const [error, setError] = React.useState("");
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  const generateAgentsFile = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedPrompt = prompt.trim();
    if (!trimmedPrompt) {
      setError("Describe your project first.");
      return;
    }

    setIsGenerating(true);
    setError("");
    setMarkdown("");

    try {
      const response = await fetch("/api/generate-agents", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt: trimmedPrompt }),
      });

      const data = (await response.json()) as {
        markdown?: string;
        error?: string;
      };

      if (!response.ok || !data.markdown) {
        throw new Error(data.error ?? "Unable to generate AGENTS.md.");
      }

      setMarkdown(data.markdown);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to generate AGENTS.md.");
    } finally {
      setIsGenerating(false);
    }
  };

  const copyMarkdown = async () => {
    if (!markdown) {
      return;
    }

    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Copy failed. Select the markdown and copy it manually.");
    }
  };

  const downloadMarkdown = () => {
    if (!markdown) {
      return;
    }

    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "AGENTS.md";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Section
      id="generator"
      title="Generate your AGENTS.md"
      className="py-12"
      maxWidthClass="max-w-5xl"
    >
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <form
          onSubmit={generateAgentsFile}
          className="not-prose flex flex-col gap-4 rounded-lg border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-black"
        >
          <div>
            <label
              htmlFor="agents-generator-prompt"
              className="block text-sm font-semibold text-gray-900 dark:text-white"
            >
              Project prompt
            </label>
            <textarea
              id="agents-generator-prompt"
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              rows={7}
              maxLength={900}
              placeholder="Describe your stack, package manager, test commands, style rules, and PR expectations."
              className="mt-2 w-full resize-y rounded-lg border border-gray-300 bg-white px-3 py-3 text-sm leading-6 text-gray-900 outline-none transition focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100 dark:focus:border-gray-200 dark:focus:ring-gray-200/10"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {EXAMPLE_PROMPTS.map((example) => (
              <button
                key={example}
                type="button"
                onClick={() => setPrompt(example)}
                className="rounded-full border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 transition hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-900"
              >
                {example}
              </button>
            ))}
          </div>

          <button
            type="submit"
            disabled={isGenerating}
            className="inline-flex items-center justify-center rounded-full bg-black px-5 py-3 text-sm font-medium text-white transition hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-black"
          >
            {isGenerating ? "Generating..." : "Generate AGENTS.md"}
          </button>

          {error ? (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
              {error}
            </p>
          ) : null}
        </form>

        <div className="not-prose rounded-lg border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-black">
          <div className="flex flex-col gap-3 border-b border-gray-200 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-gray-700">
            <div>
              <h3 className="text-base font-semibold text-gray-900 dark:text-white">
                Generated markdown
              </h3>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                Copy it into a root-level AGENTS.md file.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={copyMarkdown}
                disabled={!markdown}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-gray-300 px-3 py-2 text-sm font-medium text-gray-900 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:text-gray-100 dark:hover:bg-gray-900"
              >
                <CopyIcon className="h-4 w-4" />
                {copied ? "Copied" : "Copy"}
              </button>
              <button
                type="button"
                onClick={downloadMarkdown}
                disabled={!markdown}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-gray-300 px-3 py-2 text-sm font-medium text-gray-900 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:text-gray-100 dark:hover:bg-gray-900"
              >
                <DownloadIcon className="h-4 w-4" />
                Download
              </button>
            </div>
          </div>
          <pre className="min-h-[360px] overflow-auto rounded-b-lg bg-gray-50 p-4 text-xs leading-6 text-gray-800 dark:bg-gray-950 dark:text-gray-100">
            <code>
              {markdown ||
                "# AGENTS.md\n\nYour generated instructions will appear here."}
            </code>
          </pre>
        </div>
      </div>
    </Section>
  );
}
