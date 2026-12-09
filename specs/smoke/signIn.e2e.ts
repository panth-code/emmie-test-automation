/**
 * Smoke checks for the sign-in page: the available methods and the fields of
 * each form. Fields are inspected only; nothing is typed and no form is
 * submitted.
 */
import { desktopOnly } from "../../src/support/devices";
import { expect, test } from "../../src/support/fixtures";
import { routes } from "../../src/support/routes";

test.describe("sign-in page", () => {
    test("offers every sign-in method and links to the legal pages", async ({ screens }) => {
        const { login } = screens;
        await login.open();

        await expect(login.options.google).toBeVisible();
        await expect(login.options.apple).toBeVisible();
        await expect(login.options.phone).toBeVisible();
        await expect(login.options.email).toBeVisible();
        await expect(login.options.createAccount).toBeVisible();
        await expect(login.termsLink).toHaveAttribute("href", routes.terms);
        await expect(login.privacyLink).toHaveAttribute("href", routes.privacy);
    });

    test("email option shows a labelled email and password form", async ({ screens }) => {
        const { login } = screens;
        await login.open();
        await login.showEmailSignIn();

        await expect(login.emailForm.email).toHaveAttribute("type", "email");
        await expect(login.emailForm.email).toBeEditable();
        await expect(login.emailForm.email).toBeEmpty();
        await expect(login.emailForm.password).toHaveAttribute("type", "password");
        await expect(login.emailForm.password).toBeEditable();
        await expect(login.emailForm.submit).toBeVisible();
        await expect(login.emailForm.forgotPassword).toBeVisible();

        await login.backToOptions();
        await expect(login.options.methods).toHaveCount(4);
    });

    test("phone option shows a labelled phone number form", { tag: desktopOnly }, async ({ screens }) => {
        const { login } = screens;
        await login.open();
        await login.showPhoneSignIn();

        await expect(login.phoneForm.phone).toHaveAttribute("type", "tel");
        await expect(login.phoneForm.phone).toBeEditable();
        await expect(login.phoneForm.phone).toBeEmpty();
        await expect(login.phoneForm.sendCode).toBeVisible();

        await login.backToOptions();
    });

    test("account creation shows its fields and cannot be sent empty", { tag: desktopOnly }, async ({ screens }) => {
        const { login } = screens;
        await login.open();
        await login.showRegistration();

        const form = login.registrationForm;
        await expect(form.fullName).toBeEditable();
        await expect(form.email).toHaveAttribute("type", "email");
        await expect(form.password).toHaveAttribute("type", "password");
        await expect(form.referralCode).toBeEditable();
        await expect(form.submit).toBeDisabled();

        await login.backToOptions();
    });

    test("the sign-up address lands on the sign-in page", { tag: desktopOnly }, async ({ screens }) => {
        await screens.login.openVia(routes.signUp);

        await expect(screens.login.options.createAccount).toBeVisible();
    });
});
