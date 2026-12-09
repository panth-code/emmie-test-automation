/**
 * Hero section at the top of the home page: the level-one heading, the
 * primary call to action and the app store badges.
 */
import type { Locator } from "@playwright/test";

import { StoreBadges } from "./storeBadges";

export class HeroSection {
    readonly root: Locator;
    readonly heading: Locator;
    readonly primaryAction: Locator;
    readonly storeBadges: StoreBadges;

    constructor(root: Locator) {
        this.root = root;
        this.heading = root.getByRole("heading", { level: 1 });
        this.primaryAction = root.getByRole("link", { name: /^Get Started/ });
        this.storeBadges = new StoreBadges(root.getByTestId("store-badges"));
    }
}
