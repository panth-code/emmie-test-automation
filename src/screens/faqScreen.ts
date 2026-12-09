/**
 * FAQ page: the accordion of questions, the support contact options and the
 * closing call-to-action band.
 */
import type { Locator, Page } from "@playwright/test";

import { CallToActionBand } from "../components/callToActionBand";
import { FaqAccordion } from "../components/faqAccordion";
import { routes } from "../support/routes";
import { MarketingScreen } from "./marketingScreen";

export class FaqScreen extends MarketingScreen {
    readonly heading: Locator;
    readonly accordion: FaqAccordion;
    readonly emailSupportLinks: Locator;
    readonly resourcesLink: Locator;
    readonly closingCallToAction: CallToActionBand;

    constructor(page: Page) {
        super(page, routes.faq);
        this.heading = this.root.getByRole("heading", { level: 1 });
        this.accordion = new FaqAccordion(this.root);
        this.emailSupportLinks = this.root.getByRole("link", { name: "Email support" });
        this.resourcesLink = this.root.getByRole("link", { name: "Browse resources" });
        this.closingCallToAction = new CallToActionBand(
            this.root.locator("section").filter({ has: page.getByTestId("store-badges") }).last(),
        );
    }
}
