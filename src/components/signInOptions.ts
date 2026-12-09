/**
 * First panel of the sign-in card: the list of ways to continue (Google,
 * Apple, phone, email) and the link to account creation.
 *
 * The Google and Apple buttons hand over to an external identity provider
 * and are therefore only ever checked for presence, never pressed.
 */
import type { Locator } from "@playwright/test";

export class SignInOptions {
    readonly root: Locator;
    readonly google: Locator;
    readonly apple: Locator;
    readonly phone: Locator;
    readonly email: Locator;
    readonly createAccount: Locator;
    /** Every method button, in display order. */
    readonly methods: Locator;

    constructor(root: Locator) {
        this.root = root;
        this.google = root.getByRole("button", { name: "Continue with Google" });
        this.apple = root.getByRole("button", { name: "Continue with Apple" });
        this.phone = root.getByRole("button", { name: "Continue with phone" });
        this.email = root.getByRole("button", { name: "Continue with Email" });
        this.createAccount = root.getByRole("button", { name: "Create an account" });
        this.methods = root.getByRole("button", { name: /^Continue with/ });
    }
}
