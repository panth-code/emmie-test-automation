/**
 * Journey: a visitor tours the product through the navigation bar, from the
 * home page to "How It Works", on to the features overview and into the
 * first feature page, then returns home and follows the hero call to action
 * to the sign-in page.
 */
import type { Screens } from "../screens";
import { expect, test } from "../support/fixtures";

export async function tourTheProduct(screens: Screens): Promise<void> {
    const { home, howItWorks, features, login } = screens;

    await test.step("Open the home page", async () => {
        await home.open();
    });

    await test.step("Read how the product works", async () => {
        await home.navBar.follow("How It Works");
        await howItWorks.expectLoaded();
    });

    await test.step("Browse the features overview", async () => {
        await howItWorks.navBar.follow("Features");
        await features.expectLoaded();
        await expect(features.mainFeatures.cards).not.toHaveCount(0);
    });

    const featurePath = await test.step("Open the first feature", async () => {
        const card = features.mainFeatures.card(0);
        const target = await card.getAttribute("href");
        expect(target, "feature card target").toMatch(/^\/features\/[a-z0-9-]+$/);
        await card.click();
        return target ?? "";
    });

    await test.step("Land on that feature's own page", async () => {
        await screens.content(featurePath).expectLoaded();
    });

    await test.step("Return to the home page through the logo", async () => {
        await screens.content(featurePath).navBar.homeLink.click();
        await home.expectLoaded();
    });

    await test.step("Follow the hero call to action to the sign-in page", async () => {
        await home.hero.primaryAction.click();
        await login.expectLoaded();
    });
}
