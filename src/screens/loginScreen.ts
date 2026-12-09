/**
 * Sign-in page. A single card that starts with the list of sign-in methods
 * and swaps to the email form, the phone form or the account creation form
 * when one is chosen. It has no navigation bar or footer.
 *
 * The panel switches happen in the browser only. Nothing on this screen
 * submits a form except `emailForm.signIn`, which is used solely by the
 * signed-in scaffold.
 */
import { expect } from "@playwright/test";
import type { Locator, Page, Response } from "@playwright/test";

import { EmailSignInForm } from "../components/emailSignInForm";
import { PageMetadata } from "../components/pageMetadata";
import { PhoneSignInForm } from "../components/phoneSignInForm";
import { RegistrationForm } from "../components/registrationForm";
import { SignInOptions } from "../components/signInOptions";
import { pathPattern, routes } from "../support/routes";

export class LoginScreen {
    readonly page: Page;
    readonly path: string = routes.login;
    readonly root: Locator;
    readonly heading: Locator;
    readonly options: SignInOptions;
    readonly emailForm: EmailSignInForm;
    readonly phoneForm: PhoneSignInForm;
    readonly registrationForm: RegistrationForm;
    readonly backButton: Locator;
    readonly signInInstead: Locator;
    readonly termsLink: Locator;
    readonly privacyLink: Locator;
    readonly metadata: PageMetadata;

    constructor(page: Page) {
        this.page = page;
        this.root = page.locator("body");
        this.heading = this.root.getByRole("heading", { level: 1 });
        this.options = new SignInOptions(this.root);
        const form = this.root.locator("form");
        this.emailForm = new EmailSignInForm(form);
        this.phoneForm = new PhoneSignInForm(form);
        this.registrationForm = new RegistrationForm(form);
        this.backButton = this.root.getByRole("button", { name: /Back$/ });
        this.signInInstead = this.root.getByRole("button", { name: "Sign in", exact: true });
        this.termsLink = this.root.getByRole("link", { name: "Terms of Service" });
        this.privacyLink = this.root.getByRole("link", { name: "Privacy Policy" });
        this.metadata = new PageMetadata(page);
    }

    /** Navigates to the sign-in page and waits for the method list. */
    async open(): Promise<Response | null> {
        return this.openVia(this.path);
    }

    /** Navigates to another address that is expected to end up on the sign-in page. */
    async openVia(path: string): Promise<Response | null> {
        const response = await this.page.goto(path);
        await this.expectLoaded();
        return response;
    }

    /**
     * Navigates to the sign-in address without expecting the sign-in card,
     * for sessions that are already signed in.
     */
    async visit(): Promise<Response | null> {
        return this.page.goto(this.path);
    }

    /** Asserts that the sign-in page is displayed with its list of methods. */
    async expectLoaded(): Promise<void> {
        await expect(this.page).toHaveURL(pathPattern(this.path));
        await expect(this.heading).toBeVisible();
        await expect(this.options.email).toBeVisible();
    }

    async showEmailSignIn(): Promise<void> {
        await this.options.email.click();
        await expect(this.emailForm.email).toBeVisible();
    }

    async showPhoneSignIn(): Promise<void> {
        await this.options.phone.click();
        await expect(this.phoneForm.phone).toBeVisible();
    }

    async showRegistration(): Promise<void> {
        await this.options.createAccount.click();
        await expect(this.registrationForm.fullName).toBeVisible();
    }

    /** Returns from any form to the list of sign-in methods. */
    async backToOptions(): Promise<void> {
        await this.backButton.click();
        await expect(this.options.email).toBeVisible();
    }

    /** Asserts that the browser has left the sign-in page after a successful sign-in. */
    async expectSignedIn(): Promise<void> {
        await expect(this.page).not.toHaveURL(pathPattern(this.path));
    }
}
