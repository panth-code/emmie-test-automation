/**
 * Test fixtures shared by every spec.
 *
 * - `deviceProfile`: the device matrix entry of the running project.
 * - `screens`: the screen layer bound to the test's page.
 * - `analyticsGuard`: applied automatically; aborts requests to third-party
 *   analytics hosts so test runs are not counted as visits.
 */
import { test as base } from "@playwright/test";

import { createScreens } from "../screens";
import type { Screens } from "../screens";
import { desktopProfile } from "./devices";
import type { DeviceProfile } from "./devices";
import { env } from "./env";

export interface FrameworkOptions {
    deviceProfile: DeviceProfile;
}

interface FrameworkFixtures {
    screens: Screens;
    analyticsGuard: void;
}

/** Hosts the site loads analytics from. Nothing else is intercepted. */
const analyticsHosts = /^https?:\/\/(?:[a-z0-9-]+\.)*(?:posthog\.com|facebook\.net|facebook\.com)\//i;

export const test = base.extend<FrameworkOptions & FrameworkFixtures>({
    deviceProfile: [desktopProfile, { option: true }],

    analyticsGuard: [async ({ context }, use) => {
        if (env.blockAnalytics) {
            await context.route(analyticsHosts, (route) => route.abort());
        }
        await use();
    }, { auto: true }],

    screens: async ({ page }, use) => {
        await use(createScreens(page));
    },
});

export { expect } from "@playwright/test";
