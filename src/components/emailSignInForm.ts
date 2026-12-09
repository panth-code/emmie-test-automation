/**
 * Email and password sign-in form, shown after choosing "Continue with
 * Email" on the sign-in card.
 *
 * `signIn` submits the form and is reserved for the signed-in scaffold in
 * `specs/auth`; the public specs only inspect the fields.
 */
import type { Locator } from "@playwright/test";

import type { Credentials } from "../support/env";

export class EmailSignInForm {
    readonly root: Locator;
    readonly email: Locator;
    readonly password: Locator;
    readonly submit: Locator;
    readonly forgotPassword: Locator;

    constructor(root: Locator) {
        this.root = root;
        this.email = root.getByLabel("Email");
        this.password = root.getByLabel("Password");
        this.submit = root.getByRole("button", { name: "Sign in", exact: true });
        this.forgotPassword = root.getByRole("button", { name: "Forgot password?" });
    }

    /** Fills both fields and submits the form. */
    async signIn(credentials: Credentials): Promise<void> {
        await this.email.fill(credentials.email);
        await this.password.fill(credentials.password);
        await this.submit.click();
    }
}
