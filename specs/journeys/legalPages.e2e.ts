/**
 * Journey spec: reading the legal pages starting from the footer.
 */
import { readLegalPagesFromFooter } from "../../src/journeys/readLegalPages";
import { test } from "../../src/support/fixtures";

test.describe("visitor journeys", () => {
    test("a visitor reads the legal pages from the footer", async ({ screens }) => {
        await readLegalPagesFromFooter(screens);
    });
});
