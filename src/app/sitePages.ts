/**
 * Which open pages show the site header (Personal / Business / Corporate) above them.
 *
 * Every public page of the website is a full-screen page that opens over the home page. The header strip (PersistentTopNav) is shown whenever one of them is
 * open, so a visitor can always switch section, search, or go home. The list lives here, in one place, so a new page cannot be added without deciding whether it
 * gets the header (sitePages.test.ts fails if a page the website opens is in neither list).
 *
 * The signed-in tools (dashboards, the management panel, account tools such as Financial Reports, the field reader and the app previews) show it too: every page
 * of VINK has the header, so a person is never stranded inside a tool and can always switch section, search, or go home.
 */
export type SiteSection = "Personal" | "Business" | "Corporate";

/** The pages that belong to a section. The section's name is highlighted in the header while one of them is open. */
export const SECTION_PAGES: Record<SiteSection, readonly string[]> = {
  Personal: ["showPersonalLanding", "showPersonalAccount", "showPersonalLedger", "showCreditCard", "showCreditCardApp", "showLoan", "showInvest", "showRewards", "showInvestApp", "showRewardsApp", "showAccountApp", "showInsureApp", "showPersonalLoanApp"],
  Business: ["showBusinessLanding", "showStartBusiness", "showBusinessAccountSelector", "showBusinessAccounts", "showBusinessLedger", "showBusinessLoanApp", "showManageBusiness"],
  Corporate: ["showCorporateLedger", "showCorporateLoanApp", "showCorporateCSR", "showInvestorRelations"],
};

/** The other public pages: information, footer and application pages that belong to no one section. */
export const OTHER_SITE_PAGES: readonly string[] = [
  "selectorOpen", "showContactUs", "showAboutVINK", "showApplication", "showCareers", "showSwitchToVINK", "showSafetySecurity", "showTaxiAssociations", "showJobApp",
  "showLegal", "showBranchLocator", "showSponsorship", "showSponsorshipApply", "showBankingFees", "showBankingGuide", "showBankingChannels", "showExchangeRates", "showLatestOffers", "showMarketIndices", "showVinkBlog",
];

/** Signed-in tools and previews. They show the header like every other page; they are listed apart because they are applications, not pages of the public site. */
export const APP_PAGES: readonly string[] = [
  "showPostLogin", "showUserProfile", "showOwners", "showInvestors", "showSuperAdmin", "showBanking", 
  "showTerminalManagement", "showControlCentre", "showManagementPanel", "showTokenReader", "showSIMApp", "showAFCApp", "showVinkBankingApp",
  "showVinkBusinessBankingApp", "showVinkCorporateBankingApp", "showVinkMobileApp", "showAppLauncher", "showRevenueDashboard", "showFinancialReports",
  "showAdminDashboard", "showAdminApps", "showLogin", "showManshya", "showManshyaAdmin", "showManshyaPay",
];

export interface SiteChrome { section: SiteSection | null; showNav: boolean }

/** open: the page flags of the App, by name, true for the pages that are open. */
export function siteChrome(open: Readonly<Record<string, boolean>>): SiteChrome {
  const section = (Object.keys(SECTION_PAGES) as SiteSection[]).find((s) => SECTION_PAGES[s].some((k) => open[k])) ?? null;
  return { section, showNav: section !== null || OTHER_SITE_PAGES.some((k) => open[k]) || APP_PAGES.some((k) => open[k]) };
}

/** Whether a public page or the sign-in page is open, and no signed-in tool is: the pages that get the site's page transitions and scroll reveals. */
export function publicPageIsOpen(open: Readonly<Record<string, boolean>>): boolean {
  const { section } = siteChrome(open);
  if (APP_PAGES.some((k) => k !== "showLogin" && open[k])) return false;
  return section !== null || open.showLogin || OTHER_SITE_PAGES.some((k) => open[k]);
}
