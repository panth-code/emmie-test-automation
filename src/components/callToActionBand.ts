/**
 * Closing call-to-action band found at the bottom of the marketing pages: a
 * heading, a sign-up link and the app store badges.
 */
import type { Locator } from "@playwright/test";

import { StoreBadges } from "./storeBadges";

export class CallToActionBand {
    readonly root: Locator;
    readonly heading: Locator;
    readonly action: Locator;
    readonly storeBadges: StoreBadges;

    constructor(root: Locator) {
        this.root = root;
        this.heading = root.getByRole("heading", { level: 2 });
        this.action = root.getByRole("link", { name: /^Get Started/ });
        this.storeBadges = new StoreBadges(root.getByTestId("store-badges"));
    }
}
