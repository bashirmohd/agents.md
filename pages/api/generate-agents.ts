import type { NextApiRequest, NextApiResponse } from "next";

type GenerateAgentsResponse =
  | {
      markdown: string;
    }
  | {
      error: string;
    };

type OpenAIResponseOutputText = {
  type?: string;
  text?: string;
};

type OpenAIResponseOutputItem = {
  type?: string;
  content?: OpenAIResponseOutputText[];
};

type OpenAIResponseBody = {
  output_text?: string;
  output?: OpenAIResponseOutputItem[];
  error?: {
    message?: string;
  };
};

const OPENAI_RESPONSES_URL = "https://api.openai.com/v1/responses";
const DEFAULT_MODEL = "gpt-5.5";

const GENERATOR_INSTRUCTIONS = `You generate practical AGENTS.md files for software repositories.
Return only Markdown for the file, with no code fences and no surrounding commentary.
Use this structure when relevant:

# AGENTS.md

## Project overview
## Setup commands
## Development workflow
## Testing instructions
## Code style
## PR instructions
## Security and safety notes

Keep the output concise, specific, and directly useful for an AI coding agent.
If the user omits details, include placeholders that are easy to replace.`;

function getGeneratedText(body: OpenAIResponseBody) {
  if (typeof body.output_text === "string") {
    return body.output_text.trim();
  }

  const text = body.output
    ?.flatMap((item) => item.content ?? [])
    .map((content) => content.text ?? "")
    .join("")
    .trim();

  return text ?? "";
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<GenerateAgentsResponse>
) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  const prompt =
    typeof req.body?.prompt === "string" ? req.body.prompt.trim() : "";

  if (!prompt) {
    return res.status(400).json({ error: "A project prompt is required." });
  }

  if (prompt.length > 900) {
    return res.status(400).json({ error: "Keep the prompt under 900 characters." });
  }

  if (!process.env.OPENAI_API_KEY) {
    return res.status(500).json({
      error: "Missing OPENAI_API_KEY on the server.",
    });
  }

  try {
    const response = await fetch(OPENAI_RESPONSES_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL ?? DEFAULT_MODEL,
        instructions: GENERATOR_INSTRUCTIONS,
        input: `Create an AGENTS.md for this repository:\n\n${prompt}`,
        reasoning: {
          effort: "low",
        },
        text: {
          verbosity: "low",
        },
      }),
    });

    const body = (await response.json()) as OpenAIResponseBody;

    if (!response.ok) {
      return res.status(response.status).json({
        error: body.error?.message ?? "OpenAI request failed.",
      });
    }

    const markdown = getGeneratedText(body);

    if (!markdown) {
      return res.status(502).json({
        error: "OpenAI returned an empty response.",
      });
    }

    return res.status(200).json({ markdown });
  } catch (error) {
    console.error("AGENTS.md generation failed:", error);
    return res.status(500).json({
      error: "Unable to generate AGENTS.md right now.",
    });
  }
}
