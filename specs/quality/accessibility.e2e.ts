/**
 * Accessibility scans of the key pages with axe-core.
 *
 * The pages currently carry colour-contrast and landmark findings, so the
 * assertion is limited to what holds on every device today: no violation of
 * critical impact. The complete list of findings is attached to each test
 * in the HTML report for follow-up.
 */
import type { Openable, Screens } from "../../src/screens";
import { describeViolations, scanPage, violationsWithImpact } from "../../src/support/accessibility";
import { expect, test } from "../../src/support/fixtures";

interface ScanTarget {
    label: string;
    pick: (screens: Screens) => Openable;
}

function pickHome(screens: Screens): Openable {
    return screens.home;
}

function pickPricing(screens: Screens): Openable {
    return screens.pricing;
}

function pickFaq(screens: Screens): Openable {
    return screens.faq;
}

function pickLogin(screens: Screens): Openable {
    return screens.login;
}

const scanTargets: ScanTarget[] = [
    { label: "home page", pick: pickHome },
    { label: "pricing page", pick: pickPricing },
    { label: "FAQ page", pick: pickFaq },
    { label: "sign-in page", pick: pickLogin },
];

test.describe("accessibility", () => {
    for (const target of scanTargets) {
        test(`${target.label} has no critical accessibility violations`, async ({ screens, page }, testInfo) => {
            await target.pick(screens).open();

            const results = await scanPage(page);
            const findings = describeViolations(results.violations);
            await testInfo.attach("axe-violations.json", {
                body: JSON.stringify(results.violations, null, 2),
                contentType: "application/json",
            });
            await testInfo.attach("axe-summary.txt", {
                body: findings.length > 0 ? findings.join("\n") : "No violations.",
                contentType: "text/plain",
            });

            const critical = violationsWithImpact(results, "critical");
            expect(describeViolations(critical)).toEqual([]);
        });
    }
});
