/**
 * Smoke checks for the FAQ page: the accordion behaviour, keyboard operation
 * and the support contact options.
 */
import { desktopOnly } from "../../src/support/devices";
import { expect, test } from "../../src/support/fixtures";

test.describe("FAQ page", () => {
    test.beforeEach(async ({ screens }) => {
        await screens.faq.open();
    });

    test("lists its questions with every answer collapsed", async ({ screens }) => {
        const { accordion } = screens.faq;

        expect(await accordion.items.count()).toBeGreaterThanOrEqual(8);
        await expect(accordion.answers).toHaveCount(0);
        for (const question of await accordion.questionTexts()) {
            expect(question.length).toBeGreaterThan(0);
        }
    });

    test("expanding a question reveals its answer and collapsing hides it again", async ({ screens }) => {
        const item = screens.faq.accordion.item(0);

        await item.expand();
        await expect(item.answer).toBeVisible();
        await expect(item.answer).not.toBeEmpty();

        await item.collapse();
        await expect(item.answer).toBeHidden();
    });

    test("questions open and close independently of each other", { tag: desktopOnly }, async ({ screens }) => {
        const { accordion } = screens.faq;
        const first = accordion.item(0);
        const third = accordion.item(2);

        await first.expand();
        await third.expand();
        await expect(first.answer).toBeVisible();
        await expect(third.answer).toBeVisible();
        await expect(accordion.answers).toHaveCount(2);

        await first.collapse();
        await expect(first.answer).toBeHidden();
        await expect(third.answer).toBeVisible();
    });

    test("question buttons can be operated from the keyboard", { tag: desktopOnly }, async ({ screens }) => {
        const item = screens.faq.accordion.item(1);

        // One pointer round trip first, so the keyboard steps start from an interactive page.
        await item.expand();
        await item.collapse();

        await item.toggle.focus();
        await expect(item.toggle).toBeFocused();
        await item.toggle.press("Enter");
        await expect(item.answer).toBeVisible();
        await item.toggle.press("Space");
        await expect(item.answer).toBeHidden();
    });

    test("offers ways to reach support", { tag: desktopOnly }, async ({ screens }) => {
        const { emailSupportLinks, resourcesLink } = screens.faq;

        await expect(emailSupportLinks.first()).toBeVisible();
        await expect(emailSupportLinks.first()).toHaveAttribute("href", /^mailto:\S+@\S+\.\S+$/);
        await expect(resourcesLink).toHaveAttribute("href", "/resources");
    });
});
