/**
 * Static list of questions and answers, as shown under "Frequently asked
 * questions" on the pricing page. Unlike the FAQ accordion every answer is
 * always visible.
 */
import type { Locator } from "@playwright/test";

export class QuestionList {
    readonly root: Locator;
    readonly heading: Locator;
    readonly questions: Locator;
    readonly answers: Locator;

    constructor(root: Locator) {
        this.root = root;
        this.heading = root.getByRole("heading", { level: 2 });
        this.questions = root.getByRole("heading", { level: 3 });
        this.answers = root.getByRole("paragraph");
    }
}
