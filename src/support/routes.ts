/**
 * Public routes of the site, the navigation structure visitors see, and a
 * helper for matching a route in URL assertions.
 */

export const routes = {
    home: "/",
    pricing: "/pricing",
    faq: "/faq",
    login: "/login",
    signUp: "/signup",
    privacy: "/privacy",
    terms: "/terms",
    howItWorks: "/how-it-works",
    features: "/features",
    robots: "/robots.txt",
    sitemap: "/sitemap.xml",
    /** An address that does not exist, used to reach the not-found page. */
    missing: "/qa-check-missing-page",
} as const;

export interface NavigationEntry {
    /** Accessible name of the link. */
    name: string;
    /** Path the link points at. */
    path: string;
}

/** Internal destinations offered by the navigation bar, in display order. */
export const primaryNavigation: NavigationEntry[] = [
    { name: "How It Works", path: "/how-it-works" },
    { name: "Features", path: "/features" },
    { name: "Resources", path: "/resources" },
    { name: "Pricing", path: "/pricing" },
    { name: "About", path: "/about" },
    { name: "Blog", path: "/blog" },
];

/** Titles of the link columns in the footer. */
export const footerColumns: string[] = ["Product", "Resources", "Company", "Compare"];

/** Pages the sitemap is expected to list. */
export const indexedRoutes: string[] = [routes.home, routes.pricing, routes.faq, routes.privacy, routes.terms];

function escapeForPattern(text: string): string {
    return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Builds a pattern matching `path` on any origin, with or without a trailing
 * slash, query string or fragment.
 */
export function pathPattern(path: string): RegExp {
    const trimmed = escapeForPattern(path.replace(/\/+$/, ""));
    return new RegExp(`^https?://[^/]+${trimmed}/?(?:[?#].*)?$`);
}
