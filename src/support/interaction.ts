/**
 * Interaction helpers shared by components.
 *
 * The marketing pages are server-rendered and become interactive a moment
 * after they are displayed. A click that lands before the page script has
 * attached its handlers is ignored by the page, exactly as it would be for a
 * fast visitor, so stateful controls are clicked until the expected state is
 * observed rather than once.
 */
import { expect } from "@playwright/test";
import type { Locator } from "@playwright/test";

const settleTimeoutMs = 2_000;
const overallTimeoutMs = 20_000;

/**
 * Clicks `control` until `isDone` reports true. The state is re-read before
 * every click so a click that was handled late is never repeated.
 */
export async function clickUntil(control: Locator, isDone: () => Promise<boolean>): Promise<void> {
    await expect(async () => {
        if (!(await isDone())) {
            await control.click({ timeout: settleTimeoutMs });
        }
        await expect.poll(isDone, { timeout: settleTimeoutMs }).toBe(true);
    }).toPass({ timeout: overallTimeoutMs });
}
