/**
 * Playwright configuration.
 *
 * Projects: one per entry of the device matrix for the public suite, plus an
 * optional pair (`auth-setup`, `signed-in`) that only does work when
 * credentials are provided. Load on the site is kept low: three workers at
 * most and a single retry on CI only.
 */
import { defineConfig, devices } from "@playwright/test";
import type { PlaywrightTestConfig } from "@playwright/test";

import { desktopOnly, desktopProfile, deviceMatrix } from "./src/support/devices";
import type { DeviceProfile } from "./src/support/devices";
import { authStatePath, env } from "./src/support/env";
import type { FrameworkOptions } from "./src/support/fixtures";

type Project = NonNullable<PlaywrightTestConfig<FrameworkOptions>["projects"]>[number];

const isCi = Boolean(process.env.CI);
const authSpecs = /specs\/auth\//;

function publicProject(profile: DeviceProfile): Project {
    return {
        name: profile.name,
        testIgnore: authSpecs,
        grepInvert: profile.name === desktopProfile.name ? undefined : new RegExp(desktopOnly),
        use: {
            ...devices[profile.descriptor],
            deviceProfile: profile,
        },
    };
}

export default defineConfig<FrameworkOptions>({
    testDir: "./specs",
    testMatch: /.*\.(?:e2e|setup)\.ts$/,
    outputDir: "test-results",
    globalSetup: "./src/support/globalSetup.ts",

    fullyParallel: true,
    forbidOnly: isCi,
    workers: isCi ? 2 : 3,
    retries: isCi ? 1 : 0,
    timeout: 90_000,
    expect: { timeout: 15_000 },

    reporter: [
        ["list"],
        ["html", { outputFolder: "playwright-report", open: "never" }],
        ["./src/reporting/summaryReporter.ts", { outputFile: "reports/summary.md" }],
    ],

    use: {
        baseURL: env.baseUrl,
        locale: "en-US",
        actionTimeout: 15_000,
        navigationTimeout: 45_000,
        trace: "retain-on-failure",
        screenshot: "only-on-failure",
        video: "off",
    },

    projects: [
        ...deviceMatrix.map(publicProject),
        {
            name: "auth-setup",
            testMatch: /specs\/auth\/.*\.setup\.ts$/,
            use: {
                ...devices[desktopProfile.descriptor],
                deviceProfile: desktopProfile,
            },
        },
        {
            name: "signed-in",
            testMatch: /specs\/auth\/.*\.e2e\.ts$/,
            dependencies: ["auth-setup"],
            use: {
                ...devices[desktopProfile.descriptor],
                deviceProfile: desktopProfile,
                storageState: authStatePath,
            },
        },
    ],
});
