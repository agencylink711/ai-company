export interface LlmProvider {
  complete(prompt: string): Promise<string>;
}

export class MockLlm implements LlmProvider {
  private i = 0;
  constructor(private readonly replies: string[]) {}
  async complete(): Promise<string> {
    const reply = this.replies[Math.min(this.i, this.replies.length - 1)] ?? '';
    this.i += 1;
    return reply;
  }
}

export class GeminiLlm implements LlmProvider {
  constructor(
    private readonly apiKey: string,
    private readonly model = 'gemini-3.1-flash-lite',
  ) {}

  async complete(prompt: string): Promise<string> {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': this.apiKey },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
      },
    );
    if (!res.ok) throw new Error(`Gemini ${res.status}: ${await res.text()}`);
    const body = (await res.json()) as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };
    return body.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('') ?? '';
  }
}
