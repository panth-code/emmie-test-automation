/**
 * Global setup: confirms the site under test is reachable before any browser
 * starts, so an unreachable or mistyped `BASE_URL` fails once with a clear
 * message instead of as a timeout in every spec.
 */
import { env } from "./env";

const reachabilityTimeoutMs = 20_000;

function describeFailure(error: unknown): string {
    if (error instanceof Error) {
        const cause = error.cause instanceof Error ? ` (${error.cause.message})` : "";
        return `${error.name}: ${error.message}${cause}`;
    }
    return String(error);
}

async function globalSetup(): Promise<void> {
    let response: Response;
    try {
        response = await fetch(env.baseUrl, {
            method: "GET",
            redirect: "follow",
            signal: AbortSignal.timeout(reachabilityTimeoutMs),
        });
    } catch (error) {
        throw new Error(
            `BASE_URL ${env.baseUrl} could not be reached within ${reachabilityTimeoutMs / 1000}s: `
            + `${describeFailure(error)}. `
            + "Check the network connection and the BASE_URL value in .env, then run the suite again.",
            { cause: error },
        );
    }
    if (!response.ok) {
        throw new Error(
            `BASE_URL ${env.baseUrl} answered HTTP ${response.status} ${response.statusText}. `
            + "The suite needs a successful response from the home page before it starts.",
        );
    }
}

export default globalSetup;
