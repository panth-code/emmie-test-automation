/**
 * Responsive layout checks: pages fit the viewport width, the hero is
 * visible on arrival, the plan cards follow the device layout and the calls
 * to action are large enough to tap.
 */
import type { Openable } from "../../src/screens";
import { expect, test } from "../../src/support/fixtures";
import { boxOf, fitsHorizontally, horizontalOverflow, viewportWidth } from "../../src/support/viewport";

/** Smallest height, in CSS pixels, accepted for a primary call to action. */
const minimumTapHeight = 44;

test.describe("responsive layout", () => {
    test("key pages fit the viewport width without sideways scrolling", async ({ screens, page }) => {
        const keyScreens: Openable[] = [screens.home, screens.pricing, screens.faq, screens.login];

        for (const screen of keyScreens) {
            await test.step(`${screen.path} has no horizontal overflow`, async () => {
                await screen.open();
                expect(await horizontalOverflow(page)).toBe(0);
            });
        }
    });

    test("hero heading is in view on arrival and its call to action fits the screen", async ({ screens, page }) => {
        const { hero } = screens.home;
        await screens.home.open();

        await expect(hero.heading).toBeInViewport();
        await expect(hero.primaryAction).toBeVisible();
        const action = await boxOf(hero.primaryAction);
        expect(fitsHorizontally(action, await viewportWidth(page))).toBe(true);
    });

    test("plan cards are arranged as the device layout requires", async ({ screens, deviceProfile }) => {
        const { freePlan, fullAccessPlan } = screens.pricing;
        await screens.pricing.open();

        const free = await boxOf(freePlan.root);
        const fullAccess = await boxOf(fullAccessPlan.root);

        if (deviceProfile.planLayout === "sideBySide") {
            expect(fullAccess.x).toBeGreaterThanOrEqual(free.x + free.width);
            expect(Math.abs(fullAccess.y - free.y)).toBeLessThan(free.height);
        } else {
            expect(fullAccess.y).toBeGreaterThanOrEqual(free.y + free.height);
            expect(Math.abs(fullAccess.x - free.x)).toBeLessThanOrEqual(1);
        }
    });

    test("primary calls to action are tall enough to tap", async ({ screens }) => {
        await screens.home.open();
        const heroAction = await boxOf(screens.home.hero.primaryAction);
        expect(heroAction.height).toBeGreaterThanOrEqual(minimumTapHeight);

        await screens.pricing.open();
        for (const plan of [screens.pricing.freePlan, screens.pricing.fullAccessPlan]) {
            const action = await boxOf(plan.action);
            expect(action.height).toBeGreaterThanOrEqual(minimumTapHeight);
        }
    });
});
