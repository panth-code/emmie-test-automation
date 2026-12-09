/**
 * Features overview: a grid of the main features followed by a grid of
 * further features. Every card links to that feature's own page.
 */
import type { Locator, Page } from "@playwright/test";

import { FeatureGrid } from "../components/featureGrid";
import { routes } from "../support/routes";
import { MarketingScreen } from "./marketingScreen";

export class FeaturesScreen extends MarketingScreen {
    readonly heading: Locator;
    readonly mainFeatures: FeatureGrid;
    readonly moreFeatures: FeatureGrid;

    constructor(page: Page) {
        super(page, routes.features);
        this.heading = this.root.getByRole("heading", { level: 1 });
        this.mainFeatures = new FeatureGrid(this.root.getByTestId("main-features"));
        this.moreFeatures = new FeatureGrid(this.root.getByTestId("more-features"));
    }
}
