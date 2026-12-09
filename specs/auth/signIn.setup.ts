/**
 * Signed-in scaffold, step one: signs in through the email form and stores
 * the browser session for the `signed-in` project.
 *
 * Skipped unless both `E2E_EMAIL` and `E2E_PASSWORD` are set. The form
 * locators were checked against the public sign-in page; the step after
 * submission (leaving the sign-in page) has not been exercised with a real
 * account yet and should be confirmed on first use.
 */
import { authStatePath, env, requireCredentials } from "../../src/support/env";
import { test as setup } from "../../src/support/fixtures";

setup.describe("signed-in session", () => {
    setup.skip(env.credentials === undefined, "E2E_EMAIL and E2E_PASSWORD are not set");

    setup("sign in with email and store the session", async ({ screens, page }) => {
        const { login } = screens;

        await login.open();
        await login.showEmailSignIn();
        await login.emailForm.signIn(requireCredentials());
        await login.expectSignedIn();

        await page.context().storageState({ path: authStatePath });
    });
});
