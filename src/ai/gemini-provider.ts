import { spawn } from "node:child_process";

import type {
    AIProvider,
    ChatHistoryItem
} from "./ai-provider";

import { DEVPILOT_SYSTEM_PROMPT } from "./system-prompt";

export class GeminiProvider implements AIProvider {

    private readonly apiKey: string;

    // Keeping your existing model name
    private readonly model = "gemini-3.5-flash-lite";

    constructor(apiKey: string) {
        if (!apiKey?.trim()) {
            throw new Error("Gemini API key is missing.");
        }

        this.apiKey = apiKey;
    }

    async generateResponse(
        message: string,
        history: ChatHistoryItem[]
    ): Promise<string> {

        console.log("[Gemini] Starting request...");

        const script = `
            let input = "";

            process.stdin.setEncoding("utf8");

            process.stdin.on("data", chunk => {
                input += chunk;
            });

            process.stdin.on("end", async () => {
                try {
                    const data = JSON.parse(input);

                    const response = await fetch(
                        "https://generativelanguage.googleapis.com/v1beta/models/" +
                        encodeURIComponent(data.model) +
                        ":generateContent",
                        {
                            method: "POST",

                            headers: {
                                "Content-Type": "application/json",
                                "x-goog-api-key":
                                    process.env.DEVPILOT_GEMINI_API_KEY
                            },

                            body: JSON.stringify({
                                systemInstruction: {
                                    parts: [
                                        {
                                            text: data.systemPrompt
                                        }
                                    ]
                                },

                                contents: data.contents,

                                generationConfig: {
                                    maxOutputTokens: 4096,
                                    temperature: 0.7
                                }
                            }),

                            signal: AbortSignal.timeout(30000)
                        }
                    );

                    const result = await response.json();

                    if (!response.ok) {
                        throw new Error(
                            result.error?.message ||
                            "Gemini API request failed: " +
                            response.status
                        );
                    }

                    if (result.promptFeedback?.blockReason) {
                        throw new Error(
                            "Gemini blocked the request: " +
                            result.promptFeedback.blockReason
                        );
                    }

                    const candidate = result.candidates?.[0];

                    if (!candidate) {
                        throw new Error(
                            "Gemini did not return a response."
                        );
                    }

                    if (candidate.finishReason === "SAFETY") {
                        throw new Error(
                            "Gemini could not generate a response due to safety restrictions."
                        );
                    }

                    const text = candidate.content?.parts
                        ?.filter(part => typeof part.text === "string")
                        .map(part => part.text)
                        .join("") || "";

                    if (!text.trim()) {
                        throw new Error(
                            "Gemini returned an empty response."
                        );
                    }

                    // Send the original Markdown text.
                    // Do not HTML-escape or manually add backslashes.
                    process.stdout.write(
                        JSON.stringify({ text })
                    );

                } catch (error) {

                    process.stderr.write(
                        error instanceof Error
                            ? error.message
                            : String(error)
                    );

                    process.exitCode = 1;
                }
            });
        `;

        return new Promise((resolve, reject) => {

            const child = spawn("node", ["-e", script], {
                env: {
                    ...process.env,
                    DEVPILOT_GEMINI_API_KEY: this.apiKey
                },

                stdio: ["pipe", "pipe", "pipe"],
                windowsHide: true
            });

            let stdout = "";
            let stderr = "";
            let settled = false;

            const timeout = setTimeout(() => {
                child.kill();

                finish(
                    new Error(
                        "Gemini request timed out after 35 seconds."
                    )
                );
            }, 35000);

            function finish(error?: Error, text?: string) {

                if (settled) return;

                settled = true;

                clearTimeout(timeout);

                if (error) {
                    reject(error);
                } else {
                    resolve(text!);
                }
            }

            child.stdout.setEncoding("utf8");
            child.stderr.setEncoding("utf8");

            child.stdout.on("data", chunk => {
                stdout += chunk;
            });

            child.stderr.on("data", chunk => {
                stderr += chunk;
            });

            child.on("error", error => {
                finish(
                    new Error(
                        "Could not start Node.js: " + error.message
                    )
                );
            });

            child.on("close", code => {

                if (code !== 0) {
                    finish(
                        new Error(
                            stderr ||
                            `Node.js exited with code ${code}`
                        )
                    );

                    return;
                }

                try {
                    const result = JSON.parse(stdout);

                    if (
                        typeof result.text !== "string" ||
                        !result.text.trim()
                    ) {
                        throw new Error("Empty Gemini response.");
                    }

                    console.log(
                        "[Gemini] Response received successfully."
                    );

                    finish(undefined, result.text);

                } catch (error) {
                    finish(
                        new Error(
                            error instanceof Error
                                ? error.message
                                : "Invalid response from Node.js process."
                        )
                    );
                }
            });

            child.stdin.on("error", error => {
                console.error(
                    "[Gemini] Input error:",
                    error.message
                );
            });

            // ChatHistoryItem roles are already "user" | "model".
            // Do not compare them with "assistant".
            const contents = [
                ...history.map((item: ChatHistoryItem) => ({
                    role: item.role,

                    parts: [
                        {
                            text: item.content
                        }
                    ]
                })),

                {
                    role: "user",

                    parts: [
                        {
                            text: message
                        }
                    ]
                }
            ];

            child.stdin.end(
                JSON.stringify({
                    model: this.model,
                    systemPrompt: DEVPILOT_SYSTEM_PROMPT,
                    contents
                })
            );
        });
    }
}