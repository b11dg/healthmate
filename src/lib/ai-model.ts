import { createOpenRouter } from "@openrouter/ai-sdk-provider";

export const DEFAULT_OPENROUTER_MODEL = "nvidia/nemotron-3.5-super-vl:free";

export function getChatModelId(): string {
    return process.env.OPENROUTER_MODEL?.trim() || DEFAULT_OPENROUTER_MODEL;
}

export function getChatModel() {
    const openrouter = createOpenRouter({
        apiKey: process.env.OPENROUTER_API_KEY,
    });
    return openrouter.chat(getChatModelId());
}
