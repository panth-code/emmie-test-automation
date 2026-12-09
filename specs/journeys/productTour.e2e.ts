/**
 * Journey spec: touring the product through the navigation bar.
 */
import { tourTheProduct } from "../../src/journeys/tourProduct";
import { test } from "../../src/support/fixtures";

test.describe("visitor journeys", () => {
    test("a visitor tours the product and heads to sign-in", async ({ screens }) => {
        await tourTheProduct(screens);
    });
});
