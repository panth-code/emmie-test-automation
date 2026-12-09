/**
 * Not-found page served for addresses that do not exist: a "404" heading, a
 * short message and a link back to the home page.
 */
import type { Locator, Page } from "@playwright/test";

import { routes } from "../support/routes";
import { MarketingScreen } from "./marketingScreen";

export class NotFoundScreen extends MarketingScreen {
    readonly heading: Locator;
    readonly message: Locator;
    readonly homeLink: Locator;

    constructor(page: Page) {
        super(page, routes.missing);
        this.heading = this.root.getByRole("heading", { level: 1, name: "404" });
        this.message = this.root.getByRole("heading", { level: 2 });
        this.homeLink = this.root.getByRole("link", { name: "Back to Home" });
    }
}
