/**
 * Any marketing page that is identified by its level-one heading and has no
 * sections the suite interacts with, for example "How It Works" or a single
 * feature page.
 */
import type { Locator, Page } from "@playwright/test";

import { MarketingScreen } from "./marketingScreen";

export class ContentScreen extends MarketingScreen {
    readonly heading: Locator;

    constructor(page: Page, path: string) {
        super(page, path);
        this.heading = this.root.getByRole("heading", { level: 1 });
    }
}
