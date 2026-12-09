/**
 * Environment configuration.
 *
 * Loads `.env` from the project root when it exists and exposes the validated
 * settings used by the Playwright config, the global setup and the specs.
 * Every variable read here is documented in `.env.example`.
 */
import path from "node:path";

import dotenv from "dotenv";

dotenv.config({ path: path.resolve(__dirname, "..", "..", ".env"), quiet: true });

/** Site tested when `BASE_URL` is not set. */
export const defaultBaseUrl = "https://tryemmie.com";

/** Where the signed-in scaffold stores its browser session. Ignored by version control. */
export const authStatePath = path.resolve(__dirname, "..", "..", ".auth", "user.json");

export interface Credentials {
    email: string;
    password: string;
}

export interface EnvConfig {
    /** Origin of the site under test, without a trailing slash. */
    baseUrl: string;
    /** Present only when both `E2E_EMAIL` and `E2E_PASSWORD` are set. */
    credentials: Credentials | undefined;
    /** When true, requests to third-party analytics hosts are aborted. */
    blockAnalytics: boolean;
}

function readBaseUrl(): string {
    const raw = (process.env.BASE_URL ?? "").trim() || defaultBaseUrl;
    let parsed: URL;
    try {
        parsed = new URL(raw);
    } catch {
        throw new Error(`BASE_URL "${raw}" is not a valid absolute URL, for example ${defaultBaseUrl}.`);
    }
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
        throw new Error(`BASE_URL "${raw}" must start with http:// or https://.`);
    }
    return raw.replace(/\/+$/, "");
}

function readCredentials(): Credentials | undefined {
    const email = (process.env.E2E_EMAIL ?? "").trim();
    const password = process.env.E2E_PASSWORD ?? "";
    if (email === "" || password === "") {
        return undefined;
    }
    return { email, password };
}

/** Credentials for the signed-in scaffold. Fails with guidance when they are not configured. */
export function requireCredentials(): Credentials {
    if (env.credentials === undefined) {
        throw new Error("E2E_EMAIL and E2E_PASSWORD must both be set in .env to run the signed-in specs.");
    }
    return env.credentials;
}

function readFlag(name: string, fallback: boolean): boolean {
    const raw = (process.env[name] ?? "").trim().toLowerCase();
    if (raw === "") {
        return fallback;
    }
    return raw === "true" || raw === "1" || raw === "yes";
}

export const env: EnvConfig = {
    baseUrl: readBaseUrl(),
    credentials: readCredentials(),
    blockAnalytics: readFlag("BLOCK_ANALYTICS", true),
};
