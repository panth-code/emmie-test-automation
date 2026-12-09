/**
 * Pair of app store badges (App Store and Google Play) that accompanies the
 * sign-up calls to action.
 */
import type { Locator } from "@playwright/test";

export class StoreBadges {
    readonly root: Locator;
    readonly appStoreLink: Locator;
    readonly googlePlayLink: Locator;

    constructor(root: Locator) {
        this.root = root;
        this.appStoreLink = root.getByRole("link", { name: /App Store/ });
        this.googlePlayLink = root.getByRole("link", { name: /Google Play/ });
    }
}
