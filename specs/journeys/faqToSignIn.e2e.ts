/**
 * Journey spec: finding answers on the FAQ page and moving on to sign-in.
 */
import { findAnswersThenGetStarted } from "../../src/journeys/findAnswers";
import { test } from "../../src/support/fixtures";

test.describe("visitor journeys", () => {
    test("a visitor finds answers in the FAQ and heads to sign-in", async ({ screens }) => {
        await findAnswersThenGetStarted(screens);
    });
});
