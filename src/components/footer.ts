/**
 * Site footer: brand block with a sign-up link, titled link columns and the
 * copyright line. Present on every marketing page.
 */
import type { Locator, Page } from "@playwright/test";

import { readLinkTargets } from "../support/links";
import type { LinkTarget } from "../support/links";

export class Footer {
    readonly root: Locator;
    readonly homeLink: Locator;
    readonly getStartedLink: Locator;
    readonly links: Locator;
    readonly columnTitles: Locator;
    readonly copyright: Locator;

    private readonly page: Page;

    constructor(page: Page) {
        this.page = page;
        this.root = page.getByRole("contentinfo");
        this.homeLink = this.root.getByRole("link", { name: /^Emmie/i }).first();
        this.getStartedLink = this.root.getByRole("link", { name: /^Get Started/ });
        this.links = this.root.getByRole("link");
        this.columnTitles = this.root.getByRole("heading", { level: 4 });
        this.copyright = this.root.getByText(/©\s*\d{4}\s+Emmie/);
    }

    /** A footer link by its exact accessible name. */
    link(name: string): Locator {
        return this.root.getByRole("link", { name, exact: true });
    }

    /** The block made of a column title and the links listed under it. */
    column(title: string): Locator {
        return this.root
            .locator("div:has(> h4)")
            .filter({ has: this.page.getByRole("heading", { level: 4, name: title, exact: true }) });
    }

    /** Links listed under the given column title. */
    columnLinks(title: string): Locator {
        return this.column(title).getByRole("link");
    }

    /** Scrolls to the footer and follows one of its links. */
    async follow(name: string): Promise<void> {
        const link = this.link(name);
        await link.scrollIntoViewIfNeeded();
        await link.click();
    }

    /** Name and target of every link in the footer. */
    async destinations(): Promise<LinkTarget[]> {
        return readLinkTargets(this.links);
    }
}
