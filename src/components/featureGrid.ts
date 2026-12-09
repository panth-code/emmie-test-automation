/**
 * Grid of feature cards on the features page. Each card is a link to the
 * page describing that feature.
 */
import type { Locator } from "@playwright/test";

export class FeatureGrid {
    readonly root: Locator;
    readonly cards: Locator;

    constructor(root: Locator) {
        this.root = root;
        this.cards = root.getByRole("link");
    }

    /** The card at a zero-based position. */
    card(index: number): Locator {
        return this.cards.nth(index);
    }
}
