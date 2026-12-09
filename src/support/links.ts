/**
 * Link helpers: reading link targets out of a component and checking that
 * internal targets resolve. Checks are plain GET requests issued one at a
 * time with a short pause between them to keep the load on the site low.
 */
import type { APIRequestContext, Locator } from "@playwright/test";

export interface LinkTarget {
    /** Visible text of the link, or its image alternative text. */
    name: string;
    /** The `href` attribute exactly as written in the page. */
    href: string;
}

export interface LinkProbe {
    path: string;
    /** Final HTTP status after redirects. */
    status: number;
}

const pauseBetweenRequestsMs = 150;

function pause(milliseconds: number): Promise<void> {
    return new Promise((resolve) => {
        setTimeout(resolve, milliseconds);
    });
}

/** Reads name and target of every link matched by `links`. */
export async function readLinkTargets(links: Locator): Promise<LinkTarget[]> {
    return links.evaluateAll((anchors) => anchors.map((anchor) => {
        const image = anchor.querySelector("img");
        const text = (anchor.textContent ?? "").replace(/\s+/g, " ").trim();
        return {
            name: text !== "" ? text : (image?.getAttribute("alt") ?? ""),
            href: anchor.getAttribute("href") ?? "",
        };
    }));
}

/**
 * Reduces link targets to the unique same-origin paths among them. Fragments
 * are dropped; links to other origins and non-web schemes are left out.
 */
export function internalPaths(targets: LinkTarget[], baseUrl: string): string[] {
    const origin = new URL(baseUrl).origin;
    const paths = new Set<string>();
    for (const target of targets) {
        if (target.href === "") {
            continue;
        }
        const resolved = new URL(target.href, `${origin}/`);
        if (resolved.origin === origin && (resolved.protocol === "https:" || resolved.protocol === "http:")) {
            paths.add(`${resolved.pathname}${resolved.search}`);
        }
    }
    return [...paths];
}

/** Requests each path in turn and records the final status. */
export async function probePaths(request: APIRequestContext, paths: string[]): Promise<LinkProbe[]> {
    const probes: LinkProbe[] = [];
    for (const path of paths) {
        const response = await request.get(path, { failOnStatusCode: false });
        probes.push({ path, status: response.status() });
        await response.dispose();
        await pause(pauseBetweenRequestsMs);
    }
    return probes;
}
