/**
 * Accessibility scanning with axe-core.
 *
 * Runs the full default rule set against the current page and offers small
 * helpers to group and describe the violations, so specs can assert on the
 * impact levels that hold today and attach everything else to the report.
 */
import { AxeBuilder } from "@axe-core/playwright";
import type { Page } from "@playwright/test";

export type AxeResults = Awaited<ReturnType<AxeBuilder["analyze"]>>;
export type AxeViolation = AxeResults["violations"][number];
export type Impact = "minor" | "moderate" | "serious" | "critical";

/** Scans the whole document in its current state. */
export async function scanPage(page: Page): Promise<AxeResults> {
    return new AxeBuilder({ page }).analyze();
}

/** Violations of exactly the given impact. */
export function violationsWithImpact(results: AxeResults, impact: Impact): AxeViolation[] {
    return results.violations.filter((violation) => violation.impact === impact);
}

/** One readable line per violation: impact, rule, affected node count and help text. */
export function describeViolations(violations: AxeViolation[]): string[] {
    return violations.map((violation) => {
        const impact = violation.impact ?? "unrated";
        return `${impact}: ${violation.id} (${violation.nodes.length} nodes) - ${violation.help}`;
    });
}
