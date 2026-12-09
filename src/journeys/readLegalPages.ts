/**
 * Journey: a visitor reads the legal pages starting from the footer, follows
 * the cross-reference between the two documents and returns home through
 * the logo.
 */
import type { Screens } from "../screens";
import { expect, test } from "../support/fixtures";

export async function readLegalPagesFromFooter(screens: Screens): Promise<void> {
    const { home, privacy, terms } = screens;

    await test.step("Open the home page", async () => {
        await home.open();
    });

    await test.step("Follow the privacy policy link in the footer", async () => {
        await home.footer.follow("Privacy Policy");
        await privacy.expectLoaded();
        await expect(privacy.document.lastUpdated).toBeVisible();
    });

    await test.step("Follow the terms of service link in the footer", async () => {
        await privacy.footer.follow("Terms of Service");
        await terms.expectLoaded();
        await expect(terms.document.lastUpdated).toBeVisible();
    });

    await test.step("Jump from the terms to the text messaging section of the privacy policy", async () => {
        await terms.document.link(/SMS section of our Privacy Policy/).click();
        await privacy.expectLoaded();
        await expect(privacy.page).toHaveURL(/#sms$/);
        await expect(privacy.document.anchor("sms")).toBeInViewport();
    });

    await test.step("Return to the home page through the logo", async () => {
        await privacy.navBar.homeLink.click();
        await home.expectLoaded();
    });
}
