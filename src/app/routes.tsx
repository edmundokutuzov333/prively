import { lazy, Suspense } from "react";
import { Navigate, Outlet, useRoutes } from "react-router-dom";
import type { RouteObject } from "react-router-dom";
import { useTranslation } from "@/lib/i18n";
import { PublicNav } from "@/components/layout/PublicNav";
import { ROUTES } from "@/lib/routes";
import { readAgeVerification } from "@/lib/ageGate";
import { useAuth } from "@/app/session";
import { ExperienceGuard } from "@/app/ExperienceGuards";
import { ClientNav } from "@/components/layout/ClientNav";
import { CreatorNav } from "@/components/layout/CreatorNav";
import { AdminNav } from "@/components/layout/AdminNav";
import { AdminGuard } from "@/app/AdminGuard";

const BecomeCreator = lazy(() => import("@/features/public/BecomeCreator"));
const AgeGate = lazy(() => import("@/features/auth/AgeGate"));
const Register = lazy(() => import("@/features/auth/Register"));
const Login = lazy(() => import("@/features/auth/Login"));
const Recover = lazy(() => import("@/features/auth/Recover"));
const Verification = lazy(() => import("@/features/auth/Verification"));
const OnboardingClient = lazy(() => import("@/features/auth/OnboardingClient"));
const OnboardingCreator = lazy(() => import("@/features/auth/OnboardingCreator"));
const ContentStudio = lazy(() => import("@/pages/ContentStudioPage").then((module) => ({ default: module.ContentStudioPage })));
const Terms = lazy(() => import("@/features/public/Legal/Terms"));
const Privacy = lazy(() => import("@/features/public/Legal/Privacy"));
const ForbiddenContent = lazy(() => import("@/features/public/Legal/ForbiddenContent"));
const Refunds = lazy(() => import("@/features/public/Legal/Refunds"));
const Cookies = lazy(() => import("@/features/public/Legal/Cookies"));
const Dmca = lazy(() => import("@/features/public/Legal/Dmca"));
const Contacts = lazy(() => import("@/features/public/Legal/Contacts"));
const Feed = lazy(() => import("@/pages/ClientCorePages").then((module) => ({ default: module.ClientFeedCorePage })));
const Discover = lazy(() => import("@/pages/ClientCorePages").then((module) => ({ default: module.ClientDiscoverCorePage })));
const CreatorProfile = lazy(() => import("@/app/ClientProfileRoute").then((module) => ({ default: module.ClientProfileRoute })));
const Subscribe = lazy(() => import("@/app/ClientProfileRoute").then((module) => ({ default: module.ClientSubscribeRoute })));
const PpvPurchase = lazy(() => import("@/pages/ExperiencePages").then((module) => ({ default: module.ClientPostPage })));
const Wallet = lazy(() => import("@/pages/Phase6FinancialPages").then((module) => ({ default: module.Phase6ClientWalletPage })));
const Purchases = lazy(() => import("@/pages/ClientCorePages").then((module) => ({ default: module.ClientPurchasesCorePage })));
const Wishlist = lazy(() => import("@/pages/ClientCorePages").then((module) => ({ default: module.ClientWishlistCorePage })));
const Messages = lazy(() => import("@/pages/Phase7CommunicationPages").then((module) => ({ default: module.Phase7MessagesPage })));
const Conversation = lazy(() => import("@/pages/Phase7CommunicationPages").then((module) => ({ default: module.Phase7MessagePage })));
const Notifications = lazy(() => import("@/pages/Phase7CommunicationPages").then((module) => ({ default: module.Phase7NotificationsPage })));
const Encounters = lazy(() => import("@/pages/Phase8SafetyPages").then((module) => ({ default: module.Phase8ClientMeetingsPage })));
const Account = lazy(() => import("@/pages/ClientCorePages").then((module) => ({ default: module.ClientAccountCorePage })));
const Security = lazy(() => import("@/pages/SecuritySettingsPage").then((module) => ({ default: module.SecuritySettingsPage })));
const Wellbeing = lazy(() => import("@/pages/Phase6FinancialPages").then((module) => ({ default: module.Phase6LimitsPage })));
const Discreet = lazy(() => import("@/pages/ClientCorePages").then((module) => ({ default: module.ClientDiscreetCorePage })));
const Loyalty = lazy(() => import("@/pages/Phase9BusinessPages").then((module) => ({ default: module.Phase9ClientLoyaltyPage })));
const CustomRequests = lazy(() => import("@/pages/Phase9BusinessPages").then((module) => ({ default: module.Phase9ClientRequestsPage })));
const Auctions = lazy(() => import("@/pages/Phase9BusinessPages").then((module) => ({ default: module.Phase9ClientAuctionsPage })));
const Products = lazy(() => import("@/pages/Phase9BusinessPages").then((module) => ({ default: module.Phase9ClientStorePage })));
const Raffles = lazy(() => import("@/pages/Phase9BusinessPages").then((module) => ({ default: module.Phase9ClientGiveawaysPage })));
const Studio = ContentStudio;
const CreateChannel = ContentStudio;
const Publish = ContentStudio;
const Store = lazy(() => import("@/pages/Phase9BusinessPages").then((module) => ({ default: module.Phase9CreatorStorePage })));
const Subscriptions = lazy(() => import("@/pages/CreatorSubscriptionSettingsPage").then((module) => ({ default: module.CreatorSubscriptionSettingsPage })));
const CreatorMessages = lazy(() => import("@/pages/Phase7CommunicationPages").then((module) => ({ default: module.Phase7MessagesPage })));
const Lives = lazy(() => import("@/pages/Phase3Pages").then((module) => ({ default: module.CreatorLiveStudioPage })));
const Requests = lazy(() => import("@/pages/Phase9BusinessPages").then((module) => ({ default: module.Phase9CreatorRequestsPage })));
const CreatorAuctions = lazy(() => import("@/pages/Phase9BusinessPages").then((module) => ({ default: module.Phase9CreatorAuctionsPage })));
const Promotions = lazy(() => import("@/pages/Phase9BusinessPages").then((module) => ({ default: module.Phase9CreatorPromotionsPage })));
const CreatorRaffles = lazy(() => import("@/pages/Phase9BusinessPages").then((module) => ({ default: module.Phase9CreatorGiveawaysPage })));
const CreatorProducts = Store;
const Earnings = lazy(() => import("@/pages/Phase6FinancialPages").then((module) => ({ default: module.Phase6CreatorEarningsPage })));
const Analytics = lazy(() => import("@/pages/Phase9BusinessPages").then((module) => ({ default: module.Phase9CreatorAnalyticsPage })));
const Fans = lazy(() => import("@/pages/Phase9BusinessPages").then((module) => ({ default: module.Phase9CreatorFansPage })));
const Goals = lazy(() => import("@/pages/Phase9BusinessPages").then((module) => ({ default: module.Phase9CreatorGoalsPage })));
const Referral = lazy(() => import("@/pages/Phase9BusinessPages").then((module) => ({ default: module.Phase9CreatorReferralPage })));
const CreatorEncounters = lazy(() => import("@/pages/Phase8SafetyPages").then((module) => ({ default: module.Phase8CreatorMeetingsPage })));
const Profile = lazy(() => import("@/features/creator/Profile"));
const CreatorBlocks = lazy(() => import("@/pages/CreatorSafetyControlsPage").then((module) => ({ default: module.CreatorSafetyControlsPage })));
const Emergency = lazy(() => import("@/pages/Phase8SafetyPages").then((module) => ({ default: module.Phase8CreatorSafetyPage })));
const SharedSettings = lazy(() => import("@/pages/ClientCorePages").then((module) => ({ default: module.ClientAccountCorePage })));
const SharedReceipts = Wallet;
const SharedReport = lazy(() => import("@/pages/Phase8SafetyPages").then((module) => ({ default: module.Phase8MyReportsPage })));
const SharedBlocks = CreatorBlocks;
const SharedDevices = Security;
const SharedNotifications = Notifications;
const AdminDashboard = lazy(() => import("@/pages/AdminDashboardPage").then((module) => ({ default: module.AdminDashboardPage })));
const AdminUsers = lazy(() => import("@/pages/AdminUsersPage").then((module) => ({ default: module.AdminUsersPage })));
const AdminKycQueue = lazy(() => import("@/pages/AdminKycPage").then((module) => ({ default: module.AdminKycPage })));
const AdminModerationQueue = lazy(() => import("@/pages/Phase8SafetyPages").then((module) => ({ default: module.Phase8ModerationPage })));
const AdminFinance = lazy(() => import("@/pages/Phase6FinancialPages").then((module) => ({ default: module.Phase6FinanceAdminPage })));
const AdminCompliance = lazy(() => import("@/pages/Phase8SafetyPages").then((module) => ({ default: module.Phase8CompliancePage })));
const AdminConfig = lazy(() => import("@/pages/FeatureFlagsAdminPage").then((module) => ({ default: module.FeatureFlagsAdminPage })));
const AdminSupport = lazy(() => import("@/app/AdminSupportRoute").then((module) => ({ default: module.AdminSupportRoute })));
const AdminStorage = lazy(() => import("@/pages/AdminStoragePage").then((module) => ({ default: module.AdminStoragePage })));
const AdminProductionGate = lazy(() => import("@/pages/Phase10ProductionReadinessPage").then((module) => ({ default: module.Phase10ProductionReadinessPage })));
const SystemNotFound = lazy(() => import("@/features/system/NotFound"));
const SystemForbidden = lazy(() => import("@/features/system/Forbidden"));
const SystemOffline = lazy(() => import("@/features/system/Offline"));

function FeatureSuspense() {
  const { t } = useTranslation();
  return <div className="mx-auto max-w-5xl px-5 py-12 text-sm text-bone-500 md:px-8">{t("pageShell.loading")}</div>;
}

function PublicLayout() {

  return <div className="min-h-[calc(100vh-4rem)] bg-ink-950"><div className="mx-auto max-w-7xl px-5 py-4 md:px-8"><PublicNav /></div><div className="px-5 py-8 md:px-8 md:py-12"><Outlet /></div></div>;
}


function ProtectedAgeGate() {
  const location = window.location.pathname;
  if (!readAgeVerification()) return <Navigate to={ROUTES.AGE_GATE} replace state={{ from: location }} />;
  return <Outlet />;
}

function ClientLayout() { return <div className="space-y-6"><ClientNav /><Outlet /></div>; }

function CreatorLayout() { return <div className="space-y-6"><CreatorNav /><Outlet /></div>; }

function SharedLayout() { return <div className="space-y-6"><Outlet /></div>; }
function AdminFeatureLayout() { return <div className="space-y-6"><AdminNav /><Outlet /></div>; }

function AuthenticatedFeatureGuard() {
  const { user, loading } = useAuth();
  if (loading) return <FeatureSuspense />;
  return user ? <Outlet /> : <Navigate to={ROUTES.LOGIN} replace />;
}

function lazyElement(Component: React.LazyExoticComponent<React.ComponentType>) {
  return <Suspense fallback={<FeatureSuspense />}><Component /></Suspense>;
}

const PUBLIC_ROUTES: RouteObject[] = [
  {
    element: <PublicLayout />,
    children: [
      { path: ROUTES.BECOME_CREATOR, element: lazyElement(BecomeCreator) },
      { path: ROUTES.LEGAL_TERMS, element: lazyElement(Terms) },
      { path: ROUTES.LEGAL_PRIVACY, element: lazyElement(Privacy) },
      { path: ROUTES.LEGAL_FORBIDDEN_CONTENT, element: lazyElement(ForbiddenContent) },
      { path: ROUTES.LEGAL_REFUNDS, element: lazyElement(Refunds) },
      { path: ROUTES.LEGAL_COOKIES, element: lazyElement(Cookies) },
      { path: ROUTES.LEGAL_DMCA, element: lazyElement(Dmca) },
      { path: ROUTES.LEGAL_CONTACTS, element: lazyElement(Contacts) },
    ],
  },
];

const AUTH_ROUTES: RouteObject[] = [
  { element: <ProtectedAgeGate />, children: [
    { path: ROUTES.REGISTER, element: lazyElement(Register) },
    { element: <AuthenticatedFeatureGuard />, children: [
      { path: ROUTES.ONBOARDING_CLIENT, element: lazyElement(OnboardingClient) },
      { path: ROUTES.ONBOARDING_CREATOR, element: lazyElement(OnboardingCreator) },
    ]},
  ]},
  { path: ROUTES.VERIFICATION, element: lazyElement(Verification) },
  { path: ROUTES.AGE_GATE, element: lazyElement(AgeGate) },
  { path: ROUTES.LOGIN, element: lazyElement(Login) },
  { path: ROUTES.RECOVER, element: lazyElement(Recover) },
];

const CLIENT_ROUTES: RouteObject[] = [{ element: <ExperienceGuard />, children: [{ element: <ClientLayout />, children: [
        { path: ROUTES.FEED, element: lazyElement(Feed) },
        { path: ROUTES.DISCOVER, element: lazyElement(Discover) },
        { path: ROUTES.CLIENT_CREATOR_PROFILE_PATTERN, element: lazyElement(CreatorProfile) },
        { path: ROUTES.SUBSCRIBE_PATTERN, element: lazyElement(Subscribe) },
        { path: ROUTES.PPV_PATTERN, element: lazyElement(PpvPurchase) },
        { path: ROUTES.WALLET, element: lazyElement(Wallet) },
        { path: ROUTES.PURCHASES, element: lazyElement(Purchases) },
        { path: ROUTES.WISHLIST, element: lazyElement(Wishlist) },
        { path: ROUTES.MESSAGES, element: lazyElement(Messages) },
        { path: ROUTES.CONVERSATION_PATTERN, element: lazyElement(Conversation) },
        { path: ROUTES.NOTIFICATIONS, element: lazyElement(Notifications) },
        { path: ROUTES.ENCOUNTERS, element: lazyElement(Encounters) },
        { path: ROUTES.ACCOUNT, element: lazyElement(Account) },
        { path: ROUTES.CLIENT_SECURITY, element: lazyElement(Security) },
        { path: ROUTES.CLIENT_WELLBEING, element: lazyElement(Wellbeing) },
        { path: ROUTES.CLIENT_DISCREET, element: lazyElement(Discreet) },
        { path: ROUTES.CLIENT_LOYALTY, element: lazyElement(Loyalty) },
        { path: ROUTES.CLIENT_CUSTOM_REQUESTS, element: lazyElement(CustomRequests) },
        { path: ROUTES.CLIENT_AUCTIONS, element: lazyElement(Auctions) },
        { path: ROUTES.CLIENT_PRODUCTS, element: lazyElement(Products) },
        { path: ROUTES.CLIENT_RAFFLES, element: lazyElement(Raffles) },
] }] }];

const CREATOR_ROUTES: RouteObject[] = [{
  element: <ExperienceGuard />,
  children: [{
    element: <CreatorLayout />,
    children: [
        { path: ROUTES.CREATOR_STUDIO, element: lazyElement(Studio) },
        { path: ROUTES.CREATOR_CONTENT, element: lazyElement(ContentStudio) },
        { path: ROUTES.CREATOR_CREATE_CHANNEL, element: lazyElement(CreateChannel) },
        { path: ROUTES.CREATOR_PUBLISH, element: lazyElement(Publish) },
        { path: ROUTES.CREATOR_STORE, element: lazyElement(Store) },
        { path: ROUTES.CREATOR_SUBSCRIPTIONS, element: lazyElement(Subscriptions) },
        { path: ROUTES.CREATOR_MESSAGES, element: lazyElement(CreatorMessages) },
        { path: ROUTES.CREATOR_LIVES, element: lazyElement(Lives) },
        { path: ROUTES.CREATOR_REQUESTS, element: lazyElement(Requests) },
        { path: ROUTES.CREATOR_AUCTIONS, element: lazyElement(CreatorAuctions) },
        { path: ROUTES.CREATOR_PROMOTIONS, element: lazyElement(Promotions) },
        { path: ROUTES.CREATOR_RAFFLES, element: lazyElement(CreatorRaffles) },
        { path: ROUTES.CREATOR_PRODUCTS, element: lazyElement(CreatorProducts) },
        { path: ROUTES.CREATOR_EARNINGS, element: lazyElement(Earnings) },
        { path: ROUTES.CREATOR_ANALYTICS, element: lazyElement(Analytics) },
        { path: ROUTES.CREATOR_FANS, element: lazyElement(Fans) },
        { path: ROUTES.CREATOR_GOALS, element: lazyElement(Goals) },
        { path: ROUTES.CREATOR_REFERRAL, element: lazyElement(Referral) },
        { path: ROUTES.CREATOR_ENCOUNTERS, element: lazyElement(CreatorEncounters) },
        { path: ROUTES.CREATOR_PROFILE, element: lazyElement(Profile) },
        { path: ROUTES.CREATOR_BLOCKS, element: lazyElement(CreatorBlocks) },
        { path: ROUTES.CREATOR_EMERGENCY, element: lazyElement(Emergency) },
    ],
  }],
}];

const SHARED_ROUTES: RouteObject[] = [{
  element: <AuthenticatedFeatureGuard />,
  children: [{ element: <SharedLayout />, children: [
        { path: ROUTES.SETTINGS, element: lazyElement(SharedSettings) },
        { path: ROUTES.RECEIPTS, element: lazyElement(SharedReceipts) },
        { path: ROUTES.REPORT, element: lazyElement(SharedReport) },
        { path: ROUTES.BLOCKS, element: lazyElement(SharedBlocks) },
        { path: ROUTES.DEVICES, element: lazyElement(SharedDevices) },
        { path: ROUTES.NOTIFICATIONS, element: lazyElement(SharedNotifications) },
  ] }],
}];

const ADMIN_ROUTES: RouteObject[] = [{
  element: <AdminGuard />,
  children: [{
    element: <AdminFeatureLayout />,
    children: [
        { path: ROUTES.ADMIN, element: lazyElement(AdminDashboard) },
        { path: ROUTES.ADMIN_USERS, element: lazyElement(AdminUsers) },
        { path: ROUTES.ADMIN_KYC, element: lazyElement(AdminKycQueue) },
        { path: ROUTES.ADMIN_MODERATION, element: lazyElement(AdminModerationQueue) },
        { path: ROUTES.ADMIN_FINANCE, element: lazyElement(AdminFinance) },
        { path: ROUTES.ADMIN_COMPLIANCE, element: lazyElement(AdminCompliance) },
        { path: ROUTES.ADMIN_CONFIGURATION, element: lazyElement(AdminConfig) },
        { path: ROUTES.ADMIN_SUPPORT, element: lazyElement(AdminSupport) },
        { path: ROUTES.ADMIN_STORAGE, element: lazyElement(AdminStorage) },
        { path: ROUTES.ADMIN_PRODUCTION, element: lazyElement(AdminProductionGate) },
    ],
  }],
}];

const SYSTEM_ROUTES: RouteObject[] = [
  { path: ROUTES.FORBIDDEN, element: lazyElement(SystemForbidden) },
  { path: ROUTES.OFFLINE, element: lazyElement(SystemOffline) },
  { path: ROUTES.NOT_FOUND, element: lazyElement(SystemNotFound) },
];

const FEATURE_ROUTES: RouteObject[] = [...PUBLIC_ROUTES, ...AUTH_ROUTES, ...CLIENT_ROUTES, ...CREATOR_ROUTES, ...SHARED_ROUTES, ...ADMIN_ROUTES, ...SYSTEM_ROUTES];

export function FeatureRouteResolver() {
  return useRoutes(FEATURE_ROUTES) ?? <Navigate to="/404" replace />;
}

export { FEATURE_ROUTES };
