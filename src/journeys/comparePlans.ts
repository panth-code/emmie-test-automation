/**
 * Journey: a visitor arrives on the home page, compares the plans on the
 * pricing page, looks at annual billing and heads to account creation with
 * the full-access plan selected. The journey stops at the empty form.
 */
import type { Screens } from "../screens";
import { expect, test } from "../support/fixtures";

export async function comparePlansThenHeadToSignUp(screens: Screens): Promise<void> {
    const { home, pricing, login } = screens;

    await test.step("Open the home page", async () => {
        await home.open();
    });

    await test.step("Go to pricing from the navigation bar", async () => {
        await home.navBar.follow("Pricing");
        await pricing.expectLoaded();
    });

    await test.step("See the free plan and the full-access plan", async () => {
        await expect(pricing.plans).toHaveCount(2);
        await expect(pricing.freePlan.name).toBeVisible();
        await expect(pricing.fullAccessPlan.name).toBeVisible();
    });

    const monthlyPrice = await test.step("Note the monthly price of the full-access plan", async () => {
        expect(await pricing.billingToggle.isAnnual()).toBe(false);
        return pricing.fullAccessPlan.priceValue();
    });

    await test.step("Switch to annual billing and see a lower monthly price", async () => {
        await pricing.billingToggle.chooseAnnual();
        await expect(pricing.fullAccessPlan.annualNote).toBeVisible();
        expect(await pricing.fullAccessPlan.priceValue()).toBeLessThan(monthlyPrice);
    });

    await test.step("Choose the full-access plan", async () => {
        await pricing.fullAccessPlan.action.click();
        await login.expectLoaded();
        await expect(login.page).toHaveURL(/[?&]plan=emmie(?:&|$)/);
    });

    await test.step("Open the account creation form and leave it empty", async () => {
        await login.showRegistration();
        await expect(login.registrationForm.email).toBeVisible();
        await expect(login.registrationForm.password).toBeVisible();
        await expect(login.registrationForm.submit).toBeDisabled();
    });
}
