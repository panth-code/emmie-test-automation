/**
 * Search and sharing metadata of the public pages: title, description,
 * canonical link, robots directive, Open Graph and Twitter card tags,
 * structured data, robots.txt and the sitemap. None of this depends on the
 * viewport, so the spec runs on the desktop project only.
 */
import type { MarketingScreen, Screens } from "../../src/screens";
import { desktopOnly } from "../../src/support/devices";
import { expect, test } from "../../src/support/fixtures";
import { indexedRoutes, routes } from "../../src/support/routes";

interface IndexedPage {
    label: string;
    pick: (screens: Screens) => MarketingScreen;
    /** Whether the page publishes `og:url`. The home page currently does not. */
    publishesOpenGraphUrl: boolean;
}

function pickHome(screens: Screens): MarketingScreen {
    return screens.home;
}

function pickPricing(screens: Screens): MarketingScreen {
    return screens.pricing;
}

function pickFaq(screens: Screens): MarketingScreen {
    return screens.faq;
}

function pickPrivacy(screens: Screens): MarketingScreen {
    return screens.privacy;
}

function pickTerms(screens: Screens): MarketingScreen {
    return screens.terms;
}

function withoutTrailingSlash(path: string): string {
    return path.replace(/\/+$/, "");
}

const indexedPages: IndexedPage[] = [
    { label: "home page", pick: pickHome, publishesOpenGraphUrl: false },
    { label: "pricing page", pick: pickPricing, publishesOpenGraphUrl: true },
    { label: "FAQ page", pick: pickFaq, publishesOpenGraphUrl: true },
    { label: "privacy policy", pick: pickPrivacy, publishesOpenGraphUrl: true },
    { label: "terms of service", pick: pickTerms, publishesOpenGraphUrl: true },
];

test.describe("search and sharing metadata", { tag: desktopOnly }, () => {
    for (const indexedPage of indexedPages) {
        test(`${indexedPage.label} publishes complete metadata`, async ({ screens }) => {
            const screen = indexedPage.pick(screens);
            const { metadata } = screen;
            await screen.open();

            const title = await metadata.title();
            expect(title).toContain("Emmie");
            expect(title.length).toBeLessThanOrEqual(70);

            const description = (await metadata.description()) ?? "";
            expect(description.length, "meta description length").toBeGreaterThanOrEqual(40);
            expect(description.length, "meta description length").toBeLessThanOrEqual(180);

            const canonical = (await metadata.canonical()) ?? "";
            expect(canonical, "canonical link").toMatch(/^https:\/\//);
            expect(withoutTrailingSlash(new URL(canonical).pathname)).toBe(withoutTrailingSlash(screen.path));

            const robots = (await metadata.robots()) ?? "";
            expect(robots).toContain("index");
            expect(robots).not.toContain("noindex");
            expect(await metadata.language()).toBe("en");

            expect(await metadata.openGraph("title")).toBe(title);
            expect((await metadata.openGraph("description")) ?? "").not.toBe("");
            expect(await metadata.openGraph("type")).toBe("website");
            expect(await metadata.openGraph("site_name")).toBe("Emmie");
            expect((await metadata.openGraph("image")) ?? "").toMatch(/^https:\/\/\S+\.(?:png|jpe?g|webp)$/);
            if (indexedPage.publishesOpenGraphUrl) {
                expect(await metadata.openGraph("url")).toBe(canonical);
            }
            expect(await metadata.twitter("card")).toBe("summary_large_image");
        });
    }

    test("the social sharing image is served as an image", async ({ screens, request }) => {
        await screens.home.open();
        const image = (await screens.home.metadata.openGraph("image")) ?? "";
        expect(image, "og:image").not.toBe("");

        const response = await request.get(image);
        expect(response.status()).toBe(200);
        expect(response.headers()["content-type"]).toMatch(/^image\//);
    });

    test("home page describes the organisation and the app as structured data", async ({ screens }) => {
        await screens.home.open();

        const types = (await screens.home.metadata.structuredData()).map((block) => block.type);
        expect(types).toContain("Organization");
        expect(types).toContain("SoftwareApplication");
    });

    test("FAQ structured data has one entry per question on the page", async ({ screens }) => {
        const { faq } = screens;
        await faq.open();

        const blocks = await faq.metadata.structuredData();
        const faqBlock = blocks.find((block) => block.type === "FAQPage");
        expect(faqBlock, "FAQPage structured data block").toBeDefined();
        expect(faqBlock?.mainEntityCount).toBe(await faq.accordion.items.count());
    });

    test("robots.txt allows crawling and names the sitemap", async ({ request }) => {
        const response = await request.get(routes.robots);
        expect(response.status()).toBe(200);

        const body = await response.text();
        expect(body).toMatch(/^User-Agent:\s*\*$/im);
        expect(body).not.toMatch(/^Disallow:\s*\/\s*$/im);
        expect(body).toMatch(/^Sitemap:\s*https:\/\/\S+\/sitemap\.xml$/im);
    });

    test("sitemap lists the core public pages", async ({ request }) => {
        const response = await request.get(routes.sitemap);
        expect(response.status()).toBe(200);
        expect(response.headers()["content-type"]).toContain("xml");

        const body = await response.text();
        const listedPaths = [...body.matchAll(/<loc>([^<]+)<\/loc>/g)]
            .map((match) => withoutTrailingSlash(new URL(match[1] ?? "").pathname));
        for (const route of indexedRoutes) {
            expect(listedPaths, `sitemap entry for ${route}`).toContain(withoutTrailingSlash(route));
        }
    });
});
