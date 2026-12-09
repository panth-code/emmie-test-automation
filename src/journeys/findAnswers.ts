/**
 * Journey: a visitor looks for answers on the FAQ page, opens a couple of
 * questions and then follows the closing call to action to the sign-in
 * page, where the available sign-in methods are listed.
 */
import type { Screens } from "../screens";
import { expect, test } from "../support/fixtures";

export async function findAnswersThenGetStarted(screens: Screens): Promise<void> {
    const { faq, login } = screens;
    const firstQuestion = faq.accordion.item(0);
    const secondQuestion = faq.accordion.item(1);

    await test.step("Open the FAQ page", async () => {
        await faq.open();
    });

    await test.step("Open the first question and read its answer", async () => {
        await firstQuestion.expand();
        await expect(firstQuestion.answer).toBeVisible();
        await expect(firstQuestion.answer).not.toBeEmpty();
    });

    await test.step("Open the next question while the first stays open", async () => {
        await secondQuestion.expand();
        await expect(secondQuestion.answer).toBeVisible();
        await expect(firstQuestion.answer).toBeVisible();
    });

    await test.step("Follow the closing call to action", async () => {
        await faq.closingCallToAction.action.click();
        await login.expectLoaded();
    });

    await test.step("See the available sign-in methods", async () => {
        await expect(login.options.methods).toHaveCount(4);
        await expect(login.options.createAccount).toBeVisible();
    });
}
