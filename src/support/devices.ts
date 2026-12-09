/**
 * Device matrix.
 *
 * One entry per Playwright project. Each profile names a Chromium-based
 * descriptor from Playwright's device registry and records the layout the
 * site was observed to serve at that viewport, so responsive specs can assert
 * against the profile instead of hard-coding viewport widths.
 */

export type DeviceName = "desktop" | "tablet" | "phone";

/** How the primary navigation is presented: links in the bar, or behind a menu button. */
export type NavigationLayout = "inline" | "collapsed";

/** How the pricing plan cards are arranged. */
export type PlanLayout = "sideBySide" | "stacked";

export interface DeviceProfile {
    /** Project name used on the command line (`--project=<name>`). */
    name: DeviceName;
    /** Key in Playwright's `devices` registry. */
    descriptor: string;
    navigation: NavigationLayout;
    planLayout: PlanLayout;
}

export const desktopProfile: DeviceProfile = {
    name: "desktop",
    descriptor: "Desktop Chrome",
    navigation: "inline",
    planLayout: "sideBySide",
};

export const tabletProfile: DeviceProfile = {
    name: "tablet",
    descriptor: "Galaxy Tab S9",
    navigation: "collapsed",
    planLayout: "stacked",
};

export const phoneProfile: DeviceProfile = {
    name: "phone",
    descriptor: "Pixel 7",
    navigation: "collapsed",
    planLayout: "stacked",
};

export const deviceMatrix: DeviceProfile[] = [desktopProfile, tabletProfile, phoneProfile];

/** Tag for specs whose result does not depend on the viewport; they run on the desktop project only. */
export const desktopOnly = "@desktop-only";
