/**
 * Link check: every internal destination offered by the navigation bar and
 * the footer must resolve without a client or server error. Targets are
 * requested once each, one after another. Links to other sites are checked
 * for their attributes only and are not requested.
 */
import { desktopOnly } from "../../src/support/devices";
import { env } from "../../src/support/env";
import { expect, test } from "../../src/support/fixtures";
import { internalPaths, probePaths } from "../../src/support/links";

test.describe("site links", { tag: desktopOnly }, () => {
    test("internal navigation bar and footer links resolve", async ({ screens, request }, testInfo) => {
        const { navBar, footer } = screens.home;
        await screens.home.open();

        const targets = [...await navBar.destinations(), ...await footer.destinations()];
        const paths = internalPaths(targets, env.baseUrl);
        expect(paths.length, "internal link targets found").toBeGreaterThanOrEqual(15);

        const probes = await probePaths(request, paths);
        await testInfo.attach("link-status.json", {
            body: JSON.stringify(probes, null, 2),
            contentType: "application/json",
        });
        for (const probe of probes) {
            expect.soft(probe.status, `${probe.path} should resolve`).toBeLessThan(400);
        }
    });

    test("links to other sites open in a new tab without access to the opener", async ({ screens }) => {
        const { navBar, footer } = screens.home;
        await screens.home.open();

        for (const link of [navBar.link("For Business"), footer.link("For Business")]) {
            await expect(link).toHaveAttribute("href", /^https:\/\//);
            await expect(link).toHaveAttribute("target", "_blank");
            await expect(link).toHaveAttribute("rel", /noopener/);
        }
    });
});
