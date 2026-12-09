/**
 * Document-level metadata of a page: language, title, description, canonical
 * link, robots directive, Open Graph and Twitter card tags, and the JSON-LD
 * structured data blocks.
 */
import type { Locator, Page } from "@playwright/test";

export interface StructuredDataBlock {
    /** The schema.org type, for example `Organization` or `FAQPage`. */
    type: string;
    /** Number of entries in `mainEntity`, when the block has one. */
    mainEntityCount: number | undefined;
}

export class PageMetadata {
    readonly root: Locator;

    private readonly page: Page;

    constructor(page: Page) {
        this.page = page;
        this.root = page.locator("html");
    }

    private async attribute(selector: string, name: string): Promise<string | null> {
        const element = this.root.locator(selector);
        if ((await element.count()) === 0) {
            return null;
        }
        return element.first().getAttribute(name);
    }

    async language(): Promise<string | null> {
        return this.root.getAttribute("lang");
    }

    async title(): Promise<string> {
        return this.page.title();
    }

    async description(): Promise<string | null> {
        return this.attribute("head meta[name='description']", "content");
    }

    async canonical(): Promise<string | null> {
        return this.attribute("head link[rel='canonical']", "href");
    }

    async robots(): Promise<string | null> {
        return this.attribute("head meta[name='robots']", "content");
    }

    /** Content of an Open Graph tag, for example `openGraph("title")` for `og:title`. */
    async openGraph(property: string): Promise<string | null> {
        return this.attribute(`head meta[property='og:${property}']`, "content");
    }

    /** Content of a Twitter card tag, for example `twitter("card")` for `twitter:card`. */
    async twitter(name: string): Promise<string | null> {
        return this.attribute(`head meta[name='twitter:${name}']`, "content");
    }

    /** Type and size of every JSON-LD block in the document. */
    async structuredData(): Promise<StructuredDataBlock[]> {
        const blocks = await this.root.locator("script[type='application/ld+json']").allTextContents();
        return blocks.map((block) => {
            const parsed = JSON.parse(block) as { "@type"?: unknown; "mainEntity"?: unknown };
            return {
                type: typeof parsed["@type"] === "string" ? parsed["@type"] : "",
                mainEntityCount: Array.isArray(parsed.mainEntity) ? parsed.mainEntity.length : undefined,
            };
        });
    }
}
