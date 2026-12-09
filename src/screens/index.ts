/**
 * Entry point of the screen layer: builds every screen for a browser page so
 * specs and journeys receive them as one bundle.
 */
import type { Page, Response } from "@playwright/test";

import { routes } from "../support/routes";
import { ContentScreen } from "./contentScreen";
import { FaqScreen } from "./faqScreen";
import { FeaturesScreen } from "./featuresScreen";
import { HomeScreen } from "./homeScreen";
import { LegalScreen } from "./legalScreen";
import { LoginScreen } from "./loginScreen";
import type { MarketingScreen } from "./marketingScreen";
import { NotFoundScreen } from "./notFoundScreen";
import { PricingScreen } from "./pricingScreen";

/** Anything that can navigate to itself; satisfied by every screen. */
export interface Openable {
    path: string;
    open: () => Promise<Response | null>;
}

export interface Screens {
    home: HomeScreen;
    pricing: PricingScreen;
    faq: FaqScreen;
    privacy: LegalScreen;
    terms: LegalScreen;
    login: LoginScreen;
    howItWorks: ContentScreen;
    features: FeaturesScreen;
    notFound: NotFoundScreen;
    /** A marketing page at an arbitrary path, identified by its level-one heading. */
    content: (path: string) => ContentScreen;
}

export function createScreens(page: Page): Screens {
    function content(path: string): ContentScreen {
        return new ContentScreen(page, path);
    }

    return {
        home: new HomeScreen(page),
        pricing: new PricingScreen(page),
        faq: new FaqScreen(page),
        privacy: new LegalScreen(page, routes.privacy),
        terms: new LegalScreen(page, routes.terms),
        login: new LoginScreen(page),
        howItWorks: new ContentScreen(page, routes.howItWorks),
        features: new FeaturesScreen(page),
        notFound: new NotFoundScreen(page),
        content,
    };
}

export type { MarketingScreen };
export {
    ContentScreen,
    FaqScreen,
    FeaturesScreen,
    HomeScreen,
    LegalScreen,
    LoginScreen,
    NotFoundScreen,
    PricingScreen,
};
