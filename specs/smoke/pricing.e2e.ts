/**
 * Smoke checks for the pricing page: the two plan cards, their calls to
 * action, the billing switch and the billing questions.
 */
import { desktopOnly } from "../../src/support/devices";
import { expect, test } from "../../src/support/fixtures";
import { routes } from "../../src/support/routes";

test.describe("pricing page", () => {
    test.beforeEach(async ({ screens }) => {
        await screens.pricing.open();
    });

    test("presents the free plan and the full-access plan", async ({ screens }) => {
        const { plans, freePlan, fullAccessPlan } = screens.pricing;

        await expect(plans).toHaveCount(2);
        for (const plan of [freePlan, fullAccessPlan]) {
            await expect(plan.name).toBeVisible();
            await expect(plan.price).toBeVisible();
            await expect(plan.period).toBeVisible();
            expect(await plan.features.count()).toBeGreaterThanOrEqual(3);
            await expect(plan.action).toBeVisible();
        }
        expect(await freePlan.priceValue()).toBe(0);
        expect(await fullAccessPlan.priceValue()).toBeGreaterThan(0);
    });

    test("plan actions lead to sign-in, the paid one carrying its plan", { tag: desktopOnly }, async ({ screens }) => {
        const { freePlan, fullAccessPlan } = screens.pricing;

        await expect(freePlan.action).toHaveAttribute("href", routes.login);
        await expect(fullAccessPlan.action).toHaveAttribute("href", `${routes.login}?plan=emmie`);
    });

    test("billing switch moves the full-access plan between monthly and annual prices", async ({ screens }) => {
        const { billingToggle, freePlan, fullAccessPlan } = screens.pricing;

        await expect(billingToggle.root).not.toBeChecked();
        await expect(fullAccessPlan.annualNote).toBeHidden();
        const monthlyPrice = await fullAccessPlan.priceValue();

        await billingToggle.chooseAnnual();
        await expect(billingToggle.root).toBeChecked();
        await expect(fullAccessPlan.annualNote).toBeVisible();
        expect(await fullAccessPlan.priceValue()).toBeLessThan(monthlyPrice);
        await expect(fullAccessPlan.amounts).toHaveCount(2);
        await expect(fullAccessPlan.amounts.last()).toHaveText(`$${monthlyPrice}`);
        expect(await freePlan.priceValue()).toBe(0);

        await billingToggle.chooseMonthly();
        await expect(billingToggle.root).not.toBeChecked();
        await expect(fullAccessPlan.annualNote).toBeHidden();
        expect(await fullAccessPlan.priceValue()).toBe(monthlyPrice);
    });

    test("answers common billing questions on the page", { tag: desktopOnly }, async ({ screens }) => {
        const { questions } = screens.pricing;

        await expect(questions.heading).toBeVisible();
        const questionCount = await questions.questions.count();
        expect(questionCount).toBeGreaterThanOrEqual(5);
        await expect(questions.answers).toHaveCount(questionCount);
        for (const answer of await questions.answers.all()) {
            await expect(answer).not.toBeEmpty();
        }
    });
});
