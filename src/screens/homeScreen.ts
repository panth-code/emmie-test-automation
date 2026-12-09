/**
 * Home page: hero section, a run of headed content sections and the closing
 * call-to-action band, framed by the navigation bar and footer.
 */
import type { Locator, Page } from "@playwright/test";

import { CallToActionBand } from "../components/callToActionBand";
import { HeroSection } from "../components/heroSection";
import { routes } from "../support/routes";
import { MarketingScreen } from "./marketingScreen";

export class HomeScreen extends MarketingScreen {
    readonly heading: Locator;
    readonly hero: HeroSection;
    readonly sectionHeadings: Locator;
    readonly closingCallToAction: CallToActionBand;

    constructor(page: Page) {
        super(page, routes.home);
        const sections = this.root.locator("section");
        this.hero = new HeroSection(sections.filter({ has: page.getByRole("heading", { level: 1 }) }));
        this.heading = this.hero.heading;
        this.sectionHeadings = this.root.getByRole("heading", { level: 2 });
        this.closingCallToAction = new CallToActionBand(
            sections.filter({ has: page.getByTestId("store-badges") }).last(),
        );
    }
}
