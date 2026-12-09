/**
 * Base class for the marketing pages. Every such page has the navigation
 * bar, a main landmark with its own sections, and the footer. A screen knows
 * its own path and how to tell that it has finished loading.
 */
import { expect } from "@playwright/test";
import type { Locator, Page, Response } from "@playwright/test";

import { Footer } from "../components/footer";
import { NavBar } from "../components/navBar";
import { PageMetadata } from "../components/pageMetadata";
import { pathPattern } from "../support/routes";

export abstract class MarketingScreen {
    readonly page: Page;
    readonly path: string;
    /** The main landmark; page-specific sections are located inside it. */
    readonly root: Locator;
    readonly navBar: NavBar;
    readonly footer: Footer;
    readonly metadata: PageMetadata;
    /** Every level-one heading in the document. */
    readonly levelOneHeadings: Locator;
    /** The heading that identifies the screen. */
    abstract readonly heading: Locator;

    protected constructor(page: Page, path: string) {
        this.page = page;
        this.path = path;
        this.root = page.getByRole("main");
        this.navBar = new NavBar(page);
        this.footer = new Footer(page);
        this.metadata = new PageMetadata(page);
        this.levelOneHeadings = page.getByRole("heading", { level: 1 });
    }

    /** Navigates to the screen and waits until it is displayed. */
    async open(): Promise<Response | null> {
        const response = await this.page.goto(this.path);
        await this.expectLoaded();
        return response;
    }

    /** Asserts that the browser is on this screen and its heading is shown. */
    async expectLoaded(): Promise<void> {
        await expect(this.page).toHaveURL(pathPattern(this.path));
        await expect(this.heading).toBeVisible();
    }
}
