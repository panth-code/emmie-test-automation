/**
 * Viewport measurements used by the responsive specs: horizontal overflow of
 * the document and the position of an element relative to the viewport.
 */
import type { Locator, Page } from "@playwright/test";

export interface Box {
    x: number;
    y: number;
    width: number;
    height: number;
}

/**
 * Number of CSS pixels by which the document is wider than the viewport.
 * Zero means the page cannot be scrolled sideways.
 */
export async function horizontalOverflow(page: Page): Promise<number> {
    return page.evaluate(() => {
        const root = document.documentElement;
        return Math.max(0, root.scrollWidth - root.clientWidth);
    });
}

/** Width of the layout viewport in CSS pixels. */
export async function viewportWidth(page: Page): Promise<number> {
    return page.evaluate(() => document.documentElement.clientWidth);
}

/**
 * Box of a rendered element in document coordinates, so boxes measured at
 * different scroll positions can be compared with each other.
 */
export async function boxOf(target: Locator): Promise<Box> {
    return target.evaluate((element) => {
        const rect = element.getBoundingClientRect();
        return {
            x: rect.x + window.scrollX,
            y: rect.y + window.scrollY,
            width: rect.width,
            height: rect.height,
        };
    });
}

/** True when the box lies entirely between the left and right viewport edges. */
export function fitsHorizontally(box: Box, width: number): boolean {
    return box.x >= 0 && box.x + box.width <= width;
}
