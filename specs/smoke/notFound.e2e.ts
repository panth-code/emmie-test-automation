/**
 * Smoke check for addresses that do not exist: the response status, the
 * not-found page and the way back to the home page.
 */
import { desktopOnly } from "../../src/support/devices";
import { expect, test } from "../../src/support/fixtures";

test.describe("not-found page", { tag: desktopOnly }, () => {
    test("an unknown address answers 404 and offers a way back home", async ({ screens }) => {
        const { notFound, home } = screens;

        const response = await notFound.open();
        expect(response?.status()).toBe(404);
        await expect(notFound.message).toHaveText("Page not found");
        expect(await notFound.metadata.robots()).toContain("noindex");

        await notFound.homeLink.click();
        await home.expectLoaded();
    });
});
