/**
 * Monthly / annual billing switch above the pricing plans. The switch is on
 * when annual billing is selected.
 */
import type { Locator } from "@playwright/test";

import { clickUntil } from "../support/interaction";

export class BillingToggle {
    readonly root: Locator;

    constructor(root: Locator) {
        this.root = root;
    }

    async isAnnual(): Promise<boolean> {
        return (await this.root.getAttribute("aria-checked")) === "true";
    }

    async chooseAnnual(): Promise<void> {
        await clickUntil(this.root, () => this.isAnnual());
    }

    async chooseMonthly(): Promise<void> {
        await clickUntil(this.root, async () => !(await this.isAnnual()));
    }
}
