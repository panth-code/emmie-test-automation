/**
 * Smoke checks for the legal pages: each document's title, revision date and
 * sections, and the cross-references between the two.
 */
import type { LegalScreen, Screens } from "../../src/screens";
import { desktopOnly } from "../../src/support/devices";
import { expect, test } from "../../src/support/fixtures";

interface LegalPage {
    label: string;
    title: string;
    pick: (screens: Screens) => LegalScreen;
}

function pickPrivacy(screens: Screens): LegalScreen {
    return screens.privacy;
}

function pickTerms(screens: Screens): LegalScreen {
    return screens.terms;
}

const legalPages: LegalPage[] = [
    { label: "privacy policy", title: "Privacy Policy", pick: pickPrivacy },
    { label: "terms of service", title: "Terms of Service", pick: pickTerms },
];

test.describe("legal pages", { tag: desktopOnly }, () => {
    for (const legalPage of legalPages) {
        test(`${legalPage.label} shows its title, revision date and sections`, async ({ screens }) => {
            const screen = legalPage.pick(screens);
            await screen.open();

            await expect(screen.document.title).toHaveText(legalPage.title);
            await expect(screen.levelOneHeadings).toHaveCount(1);
            await expect(screen.document.lastUpdated).toBeVisible();
            expect(await screen.document.sectionHeadings.count()).toBeGreaterThanOrEqual(8);
            await expect(screen.document.section("Contact Us")).toBeVisible();
            await expect(screen.document.anchor("sms")).toBeAttached();
        });
    }

    test("privacy policy links to the text messaging section of the terms", async ({ screens }) => {
        const { privacy, terms } = screens;
        await privacy.open();

        const reference = privacy.document.link(/SMS section of our Terms of Service/);
        await expect(reference).toHaveAttribute("href", `${terms.path}#sms`);
        await reference.click();

        await terms.expectLoaded();
        await expect(terms.page).toHaveURL(/#sms$/);
        await expect(terms.document.anchor("sms")).toBeInViewport();
    });
});
