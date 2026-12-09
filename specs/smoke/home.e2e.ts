/**
 * Smoke checks for the home page: hero, section structure, navigation bar
 * and footer.
 */
import { desktopOnly } from "../../src/support/devices";
import { expect, test } from "../../src/support/fixtures";
import { footerColumns, primaryNavigation, routes } from "../../src/support/routes";

test.describe("home page", () => {
    test.beforeEach(async ({ screens }) => {
        await screens.home.open();
    });

    test("shows the hero heading with a sign-up call to action", async ({ screens }) => {
        const { hero } = screens.home;

        await expect(hero.heading).toBeVisible();
        await expect(hero.heading).not.toBeEmpty();
        await expect(screens.home.levelOneHeadings).toHaveCount(1);
        await expect(hero.primaryAction).toBeVisible();
        await expect(hero.primaryAction).toHaveAttribute("href", routes.login);
    });

    test("offers both app stores from the hero and the closing band", { tag: desktopOnly }, async ({ screens }) => {
        const { hero, closingCallToAction } = screens.home;

        for (const badges of [hero.storeBadges, closingCallToAction.storeBadges]) {
            await expect(badges.appStoreLink).toHaveAttribute("href", /^https:\/\/apps\.apple\.com\//);
            await expect(badges.googlePlayLink).toHaveAttribute("href", /^https:\/\/play\.google\.com\/store\/apps\//);
            for (const link of [badges.appStoreLink, badges.googlePlayLink]) {
                await expect(link).toHaveAttribute("target", "_blank");
                await expect(link).toHaveAttribute("rel", /noopener/);
            }
        }
    });

    test("has headed sections that end with a call to action", { tag: desktopOnly }, async ({ screens }) => {
        const { sectionHeadings, closingCallToAction } = screens.home;

        expect(await sectionHeadings.count()).toBeGreaterThanOrEqual(5);
        for (const heading of await sectionHeadings.all()) {
            await expect(heading).not.toBeEmpty();
        }
        await expect(closingCallToAction.heading).toBeVisible();
        await expect(closingCallToAction.action).toHaveAttribute("href", routes.login);
    });

    test("navigation bar lists the primary destinations", async ({ screens }) => {
        const { navBar } = screens.home;

        await navBar.expand();
        for (const entry of primaryNavigation) {
            await expect(navBar.link(entry.name)).toBeVisible();
            await expect(navBar.link(entry.name)).toHaveAttribute("href", entry.path);
        }
        await expect(navBar.homeLink).toHaveAttribute("href", routes.home);
    });

    test("footer groups its links under titled columns and carries the legal links", async ({ screens }) => {
        const { footer } = screens.home;

        for (const title of footerColumns) {
            await expect(footer.columnLinks(title), `links under "${title}"`).not.toHaveCount(0);
        }
        await expect(footer.link("Privacy Policy")).toHaveAttribute("href", routes.privacy);
        await expect(footer.link("Terms of Service")).toHaveAttribute("href", routes.terms);
        await expect(footer.getStartedLink).toHaveAttribute("href", routes.login);
        await expect(footer.copyright).toBeVisible();
    });
});
