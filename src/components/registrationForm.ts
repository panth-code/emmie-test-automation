/**
 * Account creation form, shown after choosing "Create an account" on the
 * sign-in card. The suite never creates accounts, so the component exposes
 * the fields for inspection only and has no submit behaviour.
 */
import type { Locator } from "@playwright/test";

export class RegistrationForm {
    readonly root: Locator;
    readonly fullName: Locator;
    readonly email: Locator;
    readonly password: Locator;
    readonly referralCode: Locator;
    readonly submit: Locator;

    constructor(root: Locator) {
        this.root = root;
        this.fullName = root.getByLabel("Full Name");
        this.email = root.getByLabel("Email");
        this.password = root.getByLabel("Password");
        this.referralCode = root.getByLabel(/Referral code/);
        this.submit = root.getByRole("button", { name: "Create account", exact: true });
    }
}
