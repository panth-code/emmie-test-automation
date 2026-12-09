/**
 * Body of a legal page (privacy policy, terms of service): title, the
 * "Last updated" line, the section headings and the links in the text.
 */
import type { Locator } from "@playwright/test";

export class LegalDocument {
    readonly root: Locator;
    readonly title: Locator;
    readonly lastUpdated: Locator;
    readonly sectionHeadings: Locator;

    constructor(root: Locator) {
        this.root = root;
        this.title = root.getByRole("heading", { level: 1 });
        this.lastUpdated = root.getByText(/^Last updated:\s*\w+ \d{1,2}, \d{4}$/);
        this.sectionHeadings = root.getByRole("heading", { level: 2 });
    }

    /** A section heading by its exact text. */
    section(name: string): Locator {
        return this.root.getByRole("heading", { level: 2, name, exact: true });
    }

    /** A link inside the document text. */
    link(name: string | RegExp): Locator {
        return this.root.getByRole("link", { name });
    }

    /** The element a fragment link such as `#sms` scrolls to. */
    anchor(id: string): Locator {
        return this.root.locator(`[id="${id}"]`);
    }
}
