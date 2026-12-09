/**
 * Pricing page: the billing switch, the two plan cards (free and full
 * access), a static list of billing questions and the closing
 * call-to-action band.
 *
 * The page has no level-one heading, so the screen is identified by its
 * first level-two heading.
 */
import type { Locator, Page } from "@playwright/test";

import { BillingToggle } from "../components/billingToggle";
import { CallToActionBand } from "../components/callToActionBand";
import { PricingCard } from "../components/pricingCard";
import { QuestionList } from "../components/questionList";
import { routes } from "../support/routes";
import { MarketingScreen } from "./marketingScreen";

/** The smallest block that holds both a feature list and an action link. */
const planCard = "div:has(ul):has(a):not(:has(div:has(ul):has(a)))";

export class PricingScreen extends MarketingScreen {
    readonly heading: Locator;
    readonly billingToggle: BillingToggle;
    readonly plans: Locator;
    readonly freePlan: PricingCard;
    readonly fullAccessPlan: PricingCard;
    readonly questions: QuestionList;
    readonly closingCallToAction: CallToActionBand;

    constructor(page: Page) {
        super(page, routes.pricing);
        const sections = this.root.locator("section");
        this.heading = this.root.getByRole("heading", { level: 2 }).first();
        this.billingToggle = new BillingToggle(this.root.getByRole("switch", { name: "Toggle annual billing" }));
        this.plans = this.root.locator(planCard);
        this.freePlan = new PricingCard(this.plans.filter({ hasText: /^\s*Free/ }), "Free");
        this.fullAccessPlan = new PricingCard(
            this.plans.filter({ hasText: /^\s*Emmie/ }),
            /^Emmie\s.*Full Access$/,
        );
        this.questions = new QuestionList(sections.filter({
            has: page.getByRole("heading", { level: 2, name: "Frequently asked questions" }),
        }));
        this.closingCallToAction = new CallToActionBand(
            sections.filter({ has: page.getByTestId("store-badges") }).last(),
        );
    }
}
