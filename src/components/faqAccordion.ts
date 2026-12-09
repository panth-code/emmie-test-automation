/**
 * Accordion of questions on the FAQ page. Each item is a button holding the
 * question; activating it shows the answer underneath, activating it again
 * hides it. Items open and close independently of each other.
 */
import type { Locator } from "@playwright/test";

import { clickUntil } from "../support/interaction";

export class FaqItem {
    readonly root: Locator;
    readonly toggle: Locator;
    readonly question: Locator;
    readonly answer: Locator;

    constructor(root: Locator) {
        this.root = root;
        this.toggle = root.getByRole("button");
        this.question = this.toggle.getByRole("heading");
        this.answer = root.getByRole("paragraph");
    }

    async isExpanded(): Promise<boolean> {
        return this.answer.isVisible();
    }

    async expand(): Promise<void> {
        await clickUntil(this.toggle, () => this.isExpanded());
    }

    async collapse(): Promise<void> {
        await clickUntil(this.toggle, async () => !(await this.isExpanded()));
    }
}

export class FaqAccordion {
    readonly root: Locator;
    /** One element per question: the block wrapping the button and its answer. */
    readonly items: Locator;
    readonly questions: Locator;
    readonly answers: Locator;

    constructor(root: Locator) {
        this.root = root;
        this.items = root.locator("div:has(> button)");
        this.questions = this.items.getByRole("button");
        this.answers = this.items.getByRole("paragraph");
    }

    /** The item at a zero-based position. */
    item(index: number): FaqItem {
        return new FaqItem(this.items.nth(index));
    }

    /** Text of every question, in display order. */
    async questionTexts(): Promise<string[]> {
        const texts = await this.questions.allInnerTexts();
        return texts.map((text) => text.trim());
    }
}
