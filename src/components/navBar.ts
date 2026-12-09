/**
 * Navigation bar shown at the top of every marketing page.
 *
 * On wide viewports the destinations sit in the bar itself. On narrow
 * viewports they are tucked behind a menu button whose accessible name
 * switches between "Open menu" and "Close menu". The component hides that
 * difference: `follow` works on every device.
 */
import type { Locator, Page } from "@playwright/test";

import { clickUntil } from "../support/interaction";
import { readLinkTargets } from "../support/links";
import type { LinkTarget } from "../support/links";

export class NavBar {
    readonly root: Locator;
    readonly homeLink: Locator;
    readonly links: Locator;
    /**
     * Sign-up link of the bar. On narrow viewports it sits at the end of the
     * menu panel, which is currently too short to show it.
     */
    readonly getStartedLink: Locator;
    readonly openMenuButton: Locator;
    readonly closeMenuButton: Locator;

    constructor(page: Page) {
        this.root = page.getByRole("banner");
        this.homeLink = this.root.getByRole("link", { name: /^Emmie/i }).first();
        this.links = this.root.getByRole("navigation").getByRole("link");
        this.getStartedLink = this.root.getByRole("link", { name: /^Get Started/ });
        this.openMenuButton = this.root.getByRole("button", { name: "Open menu" });
        this.closeMenuButton = this.root.getByRole("button", { name: "Close menu" });
    }

    /** A destination link by its exact accessible name. */
    link(name: string): Locator {
        return this.root.getByRole("navigation").getByRole("link", { name, exact: true });
    }

    /** True when this viewport presents the destinations behind a menu button. */
    async usesMenuButton(): Promise<boolean> {
        return this.openMenuButton.or(this.closeMenuButton).isVisible();
    }

    /** Opens the menu when there is one; does nothing on wide viewports. */
    async expand(): Promise<void> {
        if (await this.usesMenuButton()) {
            await clickUntil(this.openMenuButton, () => this.closeMenuButton.isVisible());
        }
    }

    /** Closes the menu when there is one; does nothing on wide viewports. */
    async collapse(): Promise<void> {
        if (await this.usesMenuButton()) {
            await clickUntil(this.closeMenuButton, () => this.openMenuButton.isVisible());
        }
    }

    /** Follows a destination link, opening the menu first where needed. */
    async follow(name: string): Promise<void> {
        await this.expand();
        await this.link(name).click();
    }

    /** Name and target of every destination link currently exposed. */
    async destinations(): Promise<LinkTarget[]> {
        return readLinkTargets(this.links);
    }
}
