/**
 * A single plan card on the pricing page: plan name, price with its billing
 * period, the list of included features and the call to action.
 */
import type { Locator } from "@playwright/test";

const priceText = /^\$\d+(?:\.\d{2})?$/;

export class PricingCard {
    readonly root: Locator;
    readonly name: Locator;
    /** The price the visitor pays per period (the first amount shown on the card). */
    readonly price: Locator;
    /** Every amount on the card, including a struck-through reference price. */
    readonly amounts: Locator;
    readonly period: Locator;
    readonly features: Locator;
    readonly annualNote: Locator;
    readonly action: Locator;

    constructor(root: Locator, name: string | RegExp) {
        this.root = root;
        this.name = root.getByText(name, { exact: true }).first();
        this.amounts = root.getByText(priceText);
        this.price = this.amounts.first();
        this.period = root.getByText(/^\/\s*(?:month|year|forever)$/);
        this.features = root.getByRole("listitem");
        this.annualNote = root.getByText(/billed annually/i);
        this.action = root.getByRole("link");
    }

    /** The current price as a number of dollars. */
    async priceValue(): Promise<number> {
        const text = await this.price.innerText();
        return Number(text.replace("$", ""));
    }
}
