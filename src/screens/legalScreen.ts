/**
 * A legal page. The privacy policy and the terms of service share one
 * layout, so both are instances of this screen with their own path.
 */
import type { Locator, Page } from "@playwright/test";

import { LegalDocument } from "../components/legalDocument";
import { MarketingScreen } from "./marketingScreen";

export class LegalScreen extends MarketingScreen {
    readonly heading: Locator;
    readonly document: LegalDocument;

    constructor(page: Page, path: string) {
        super(page, path);
        this.document = new LegalDocument(this.root);
        this.heading = this.document.title;
    }
}
