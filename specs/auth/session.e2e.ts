/**
 * Signed-in scaffold, step two: a starting point for specs that need an
 * account. Runs in the `signed-in` project with the session stored by the
 * setup, and is skipped unless both `E2E_EMAIL` and `E2E_PASSWORD` are set.
 *
 * The expectation below (a signed-in member is moved on from the sign-in
 * page) has not been exercised with a real account yet and should be
 * confirmed on first use.
 */
import { env } from "../../src/support/env";
import { test } from "../../src/support/fixtures";

test.describe("signed-in session", () => {
    test.skip(env.credentials === undefined, "E2E_EMAIL and E2E_PASSWORD are not set");

    test("a stored session is moved on from the sign-in page", async ({ screens }) => {
        await screens.login.visit();

        await screens.login.expectSignedIn();
    });
});
