/**
 * Phone sign-in form, shown after choosing "Continue with phone". Submitting
 * it sends a text message, so the component deliberately offers no method
 * that presses the send button.
 */
import type { Locator } from "@playwright/test";

export class PhoneSignInForm {
    readonly root: Locator;
    readonly phone: Locator;
    readonly sendCode: Locator;

    constructor(root: Locator) {
        this.root = root;
        this.phone = root.getByLabel("Phone number");
        this.sendCode = root.getByRole("button", { name: "Text me a code" });
    }
}
