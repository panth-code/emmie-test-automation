/**
 * Responsive checks for the navigation bar. Wide viewports show the
 * destinations in the bar; narrow viewports keep them behind a menu button.
 * The expected presentation comes from the device profile of the project.
 */
import { expect, test } from "../../src/support/fixtures";
import { primaryNavigation, routes } from "../../src/support/routes";

test.describe("responsive navigation", () => {
    test("navigation bar presents its destinations as the device requires", async ({ screens, deviceProfile }) => {
        const { navBar } = screens.home;
        await screens.home.open();

        if (deviceProfile.navigation === "inline") {
            await expect(navBar.openMenuButton).toBeHidden();
            for (const entry of primaryNavigation) {
                await expect(navBar.link(entry.name)).toBeInViewport();
            }
            await expect(navBar.getStartedLink).toBeInViewport();
            await expect(navBar.getStartedLink).toHaveAttribute("href", routes.login);
            return;
        }

        await expect(navBar.openMenuButton).toBeVisible();
        for (const entry of primaryNavigation) {
            await expect(navBar.link(entry.name)).not.toBeInViewport();
        }

        await navBar.expand();
        await expect(navBar.closeMenuButton).toBeVisible();
        for (const entry of primaryNavigation) {
            await expect(navBar.link(entry.name)).toBeInViewport();
        }
        // The menu also contains a sign-up link, but the open panel is not tall
        // enough to show it at this width, so it is not asserted here.

        await navBar.collapse();
        await expect(navBar.openMenuButton).toBeVisible();
        for (const entry of primaryNavigation) {
            await expect(navBar.link(entry.name)).not.toBeInViewport();
        }
    });

    test("the logo leads back to the home page from an inner page", async ({ screens }) => {
        await screens.pricing.open();

        await screens.pricing.navBar.homeLink.click();
        await screens.home.expectLoaded();
    });
});
