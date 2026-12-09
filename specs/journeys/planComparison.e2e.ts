/**
 * Journey spec: comparing the plans and heading to account creation.
 */
import { comparePlansThenHeadToSignUp } from "../../src/journeys/comparePlans";
import { test } from "../../src/support/fixtures";

test.describe("visitor journeys", () => {
    test("a visitor compares the plans and heads to sign-up", async ({ screens }) => {
        await comparePlansThenHeadToSignUp(screens);
    });
});
