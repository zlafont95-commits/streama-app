import { PetProvider } from './context/PetContext';
import { PetCompanionOverlay } from './components/pet/PetCompanionOverlay';
import PetMarketplacePage from './pages/PetMarketplacePage';
import Login from "./pages/Login";
/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 *
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * OWNERSHIP AND RIGHTS:
 * - All code, features, files, and intellectual property contained herein are the sole
 *   and exclusive property of Zachary Lafontaine.
 * - This software and all associated documentation are proprietary and confidential.
 *
 * LICENSING AND USAGE:
 * - Unauthorized access, use, modification, reproduction, or distribution of this software
 *   is strictly prohibited without explicit written permission from Zachary Lafontaine.
 * - Any use of this software, its code, features, or files requires:
 *   1. Explicit written permission from Zachary Lafontaine
 *   2. An agreed-upon payment to Zachary Lafontaine
 *   3. A signed licensing agreement
 *
 * RESTRICTIONS:
 * - You may not copy, modify, merge, publish, distribute, sublicense, or sell copies
 *   of this software without explicit written consent and payment.
 * - You may not reverse engineer, decompile, or attempt to derive the source code.
 * - You may not use this software for any commercial purpose without authorization.
 *
 * DISCLAIMER:
 * This software is provided "as is" without warranty of any kind. Zachary Lafontaine
 * shall not be liable for any damages arising from the use or inability to use this software.
 *
 * For licensing inquiries, contact: zlafont95@gmail.com
 *
 * Last Updated: August 11, 2026
 */

import { Route, Switch } from "wouter";
import { lazy, Suspense } from "react";
import ErrorBoundary from "./components/ErrorBoundary";
import AppRuntime from "./components/AppRuntime";
import FeatureRouteAccessGate from "./components/FeatureRouteAccessGate";
import { NavigationProvider, useNavigation } from "./contexts/NavigationContext";

// Route-level lazy loading keeps the first visit focused on the requested view.
const NotFound = lazy(() => import("@/pages/NotFound"));
const Home = lazy(() => import("@/pages/Home"));
const Subscription = lazy(() => import("@/pages/Subscription"));
const PaymentSuccess = lazy(() => import("@/pages/PaymentSuccess"));
const Videos = lazy(() => import("@/pages/Videos"));
const Music = lazy(() => import("@/pages/Music"));
const HearingTest = lazy(() => import("@/pages/HearingTest"));
const Casting = lazy(() => import("@/pages/Casting"));
const StreamingGroups = lazy(() => import("@/pages/StreamingGroups"));
const SocialFeed = lazy(() => import("@/pages/SocialFeed"));
const CrossApp = lazy(() => import("@/pages/CrossApp"));
const ActiveUsers = lazy(() => import("@/pages/ActiveUsers"));
const Chat = lazy(() => import("@/pages/Chat"));
const VideoInvites = lazy(() => import("@/pages/VideoInvites"));
const PointsDashboard = lazy(() => import("@/pages/PointsDashboard"));
const SocialHub = lazy(() => import("@/pages/SocialHub"));
const Podcasts = lazy(() => import("@/pages/Podcasts"));
const PlatformConnections = lazy(() => import("@/pages/PlatformConnections"));
const UnifiedMessaging = lazy(() => import("@/pages/UnifiedMessaging"));
const GroupChat = lazy(() => import("@/pages/GroupChat"));
const FriendSync = lazy(() => import("@/pages/FriendSync"));
const GroupInvites = lazy(() => import("@/pages/GroupInvites"));
const ExpandedSocialApps = lazy(() => import("@/pages/ExpandedSocialApps"));
const Pricing = lazy(() => import("@/pages/Pricing"));
const PaymentHistory = lazy(() => import("@/pages/PaymentHistory"));
const Notifications = lazy(() => import("@/pages/Notifications"));
const Referrals = lazy(() => import("@/pages/Referrals"));
const Analytics = lazy(() => import("@/pages/Analytics"));
const PaymentProducts = lazy(() => import("@/pages/PaymentProducts"));
const Checkout = lazy(() => import("@/pages/Checkout"));
const SubscriptionManager = lazy(() => import("@/pages/SubscriptionManager"));
const PaymentAnalyticsDashboard = lazy(() => import("@/pages/PaymentAnalyticsDashboard"));
const LiveMetrics = lazy(() => import("@/pages/LiveMetrics"));
const Integrations = lazy(() => import("@/pages/Integrations"));
const SidecarStudio = lazy(() => import("@/pages/SidecarStudio"));
const ApiKeys = lazy(() => import("@/pages/ApiKeys"));
const PlaylistImport = lazy(() => import("@/pages/PlaylistImport"));
const PlaylistLibrary = lazy(() => import("@/pages/PlaylistLibrary"));
const PushNotifications = lazy(() => import("@/pages/PushNotifications"));
const OAuthCallback = lazy(() => import("@/pages/OAuthCallback"));
const OAuthConnections = lazy(() => import("@/pages/OAuthConnections"));
const ConnectivityHub = lazy(() => import("@/pages/ConnectivityHub"));
const MassInvite = lazy(() => import("@/pages/MassInvite"));
const ConnectivityRewards = lazy(() => import("@/pages/ConnectivityRewards"));
const LiveChat = lazy(() => import("@/pages/LiveChat"));
const LiveBroadcasts = lazy(() => import("@/pages/LiveBroadcasts"));
const VideoChat = lazy(() => import("@/pages/VideoChat"));
const WatchParty = lazy(() => import("@/pages/WatchParty"));
const MusicQueue = lazy(() => import("@/pages/MusicQueue"));
const ListeningActivity = lazy(() => import("@/pages/ListeningActivity"));
const StripeCheckout = lazy(() => import("@/pages/StripeCheckout"));
const CrossPlatformGroupChat = lazy(() => import("@/pages/CrossPlatformGroupChat"));
const EnhancedFeatures = lazy(() => import("@/pages/EnhancedFeatures"));
const PointsProgramAdvanced = lazy(() => import("@/pages/PointsProgramAdvanced"));
const GiftPoints = lazy(() => import("@/pages/GiftPoints"));
const Messages = lazy(() => import("@/pages/Messages"));
const Settings = lazy(() => import("@/pages/Settings"));
const Profile = lazy(() => import("@/pages/Profile"));
const Account = lazy(() => import("@/pages/Account"));
const Privacy = lazy(() => import("@/pages/Privacy"));
const Discover = lazy(() => import("@/pages/Discover"));
const ExploreMusic = lazy(() => import("@/pages/ExploreMusic"));
const DiscoveryBrowse = lazy(() => import("@/pages/DiscoveryBrowse"));
const AdvancedSearch = lazy(() => import("@/pages/AdvancedSearch"));
const Playlists = lazy(() => import("@/pages/Playlists"));
const LikedSongs = lazy(() => import("@/pages/LikedSongs"));
const ListeningHistory = lazy(() => import("@/pages/ListeningHistory"));
const DeviceCasting = lazy(() => import("@/pages/DeviceCasting"));
const Achievements = lazy(() => import("@/pages/Achievements"));
const LicenseManagement = lazy(() => import("@/pages/LicenseManagement"));
const AdminLicensePortal = lazy(() => import("@/pages/AdminLicensePortal"));
const IPFSUpload = lazy(() => import("@/pages/IPFSUpload"));
const WatchPartyLanding = lazy(() => import("@/pages/WatchPartyLanding"));
const SharedMusicQueueLanding = lazy(() => import("@/pages/SharedMusicQueueLanding"));
const SocialStreamingLanding = lazy(() => import("@/pages/SocialStreamingLanding"));
const RewardsLanding = lazy(() => import("@/pages/RewardsLanding"));
const TasksRewards = lazy(() => import("@/pages/TasksRewards"));
const CompanionDashboard = lazy(() => import("@/pages/CompanionDashboard"));
const CompanionMultiplayer = lazy(() => import("@/pages/CompanionMultiplayer"));
const CompanionCollectible = lazy(() => import("@/pages/CompanionCollectible"));
const PetMarketplace = lazy(() => import("@/pages/PetMarketplace"));
const DJMode = lazy(() => import("@/pages/DJMode"));
const AdminDashboard = lazy(() => import("@/pages/AdminDashboard"));
const UserManagement = lazy(() => import("@/pages/UserManagement"));
const SystemSettings = lazy(() => import("@/pages/SystemSettings"));
const AuditLogs = lazy(() => import("@/pages/AuditLogs"));
const ContentModeration = lazy(() => import("@/pages/ContentModeration"));
const CreatorCatalogReview = lazy(() => import("@/pages/CreatorCatalogReview"));
const ExternalServiceSettings = lazy(() => import("@/pages/ExternalServiceSettings"));
const CreatorCatalogSubmission = lazy(() => import("@/pages/CreatorCatalogSubmission"));
const PetMemeCards = lazy(() => import("@/pages/PetMemeCards"));
const PrivacyPolicy = lazy(() => import("@/pages/PrivacyPolicy"));
const TermsAndConditions = lazy(() => import("@/pages/TermsAndConditions"));

function RouteLoadingFallback() {
  return (
    <main className="flex min-h-[60vh] items-center justify-center" aria-busy="true" aria-live="polite">
      <div className="flex flex-col items-center gap-3 text-sm text-muted-foreground">
        <span className="h-9 w-9 animate-spin rounded-full border-2 border-primary/25 border-t-primary" />
        <span>Loading Streama…</span>
      </div>
    </main>
  );
}

function AppShellLoadingFallback() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background" aria-busy="true" aria-live="polite">
      <div className="flex flex-col items-center gap-3 text-sm text-muted-foreground">
        <span className="h-9 w-9 animate-spin rounded-full border-2 border-primary/25 border-t-primary" />
        <span>Preparing Streama…</span>
      </div>
    </main>
  );
}

function PageTransition({ children }: { children: React.ReactNode }) {
  const { currentPath } = useNavigation();

  return (
    <div key={currentPath} className="streama-route-stage streama-route-enter" data-route-path={currentPath}>
      {children}
    </div>
  );
}


const BookDetail = lazy(() => import("@/pages/BookDetail"));
const Library = lazy(() => import("@/pages/Library"));
const CreationsHistory = lazy(() => import("@/pages/CreationsHistory"));
const StreamStudioPage = lazy(() => import("@/pages/StreamStudioPage"));
const StoriliFeaturePage = lazy(() => import("@/pages/StoriliFeaturePage"));
const PetArenaStudioPage = lazy(() => import("@/pages/PetArenaStudioPage"));
const Recommendations = lazy(() => import("@/pages/Recommendations"));
const HistorySearch = lazy(() => import("@/pages/HistorySearch"));
const Bookmarks = lazy(() => import("@/pages/Bookmarks"));
const VisualMetrics = lazy(() => import("@/pages/VisualMetrics"));
const BookSearchResults = lazy(() => import("@/pages/SearchResults"));
const PodcastEpisode = lazy(() => import("@/pages/PodcastEpisode"));

function Router() {
  return (
    <Suspense fallback={<RouteLoadingFallback />}>
      <FeatureRouteAccessGate>
        <Switch>
        {/* Core Navigation */}
        <Route path="/" component={Home} />
        <Route path="/music" component={Music} />
        <Route path="/videos" component={Videos} />
        <Route path="/podcasts" component={Podcasts} />
        <Route path="/explore" component={ExploreMusic} />
        <Route path="/genre-explorer" component={DiscoveryBrowse} />
        <Route path="/mood-playlists" component={DiscoveryBrowse} />
        <Route path="/new-releases" component={DiscoveryBrowse} />
        <Route path="/trending" component={DiscoveryBrowse} />
        <Route path="/playlists" component={Playlists} />
        <Route path="/liked-songs" component={LikedSongs} />
        <Route path="/listening-history" component={ListeningHistory} />
        <Route path="/history" component={ListeningHistory} />
        <Route path="/device-casting" component={DeviceCasting} />
        <Route path="/achievements" component={Achievements} />

        {/* Social Features */}
        <Route path="/social-feed" component={SocialFeed} />
        <Route path="/social-hub" component={SocialHub} />
        <Route path="/active-users" component={ActiveUsers} />
        <Route path="/friend-sync" component={FriendSync} />
        <Route path="/friends" component={FriendSync} />
        <Route path="/points-dashboard" component={PointsDashboard} />

        {/* Messaging */}
        <Route path="/chat" component={Chat} />
        <Route path="/live-chat" component={LiveChat} />
      <Route path="/live-broadcasts" component={LiveBroadcasts} />
        <Route path="/video-chat" component={VideoChat} />
        <Route path="/unified-messaging" component={UnifiedMessaging} />
        <Route path="/group-chat" component={GroupChat} />
        <Route path="/cross-platform-chat" component={CrossPlatformGroupChat} />

        {/* Groups & Invites */}
        <Route path="/streaming-groups" component={StreamingGroups} />
        <Route path="/group-invites" component={GroupInvites} />
        <Route path="/video-invites" component={VideoInvites} />
        <Route path="/watch-party" component={WatchParty} />
        <Route path="/music-queue" component={MusicQueue} />
        <Route path="/dj-mode" component={DJMode} />
        <Route path="/listening-activity" component={ListeningActivity} />

        {/* Engagement */}
        <Route path="/points" component={PointsDashboard} />
        <Route path="/tasks" component={TasksRewards} />
        <Route path="/gift-points" component={GiftPoints} />
        <Route path="/messages" component={Messages} />
        <Route path="/settings" component={Settings} />
        <Route path="/profile" component={Profile} />
        <Route path="/account" component={Account} />
        <Route path="/privacy" component={Privacy} />
        <Route path="/discover" component={Discover} />
        <Route path="/search" component={AdvancedSearch} />
        <Route path="/referrals" component={Referrals} />
        <Route path="/notifications" component={Notifications} />

        {/* Payment & Subscription */}
        <Route path="/subscription" component={SubscriptionManager} />
        <Route path="/products" component={PaymentProducts} />
        <Route path="/checkout" component={Checkout} />
        <Route path="/stripe-checkout" component={StripeCheckout} />
        <Route path="/pricing" component={Pricing} />
        <Route path="/payment-history" component={PaymentHistory} />
        <Route path="/payment/success" component={PaymentSuccess} />

        {/* Analytics & Insights */}
        <Route path="/analytics" component={Analytics} />
        <Route path="/payment-analytics" component={PaymentAnalyticsDashboard} />
        <Route path="/live-metrics" component={LiveMetrics} />

        {/* Integrations */}
        <Route path="/integrations" component={Integrations} />
        <Route path="/sidecar" component={SidecarStudio} />
        <Route path="/api-keys" component={ApiKeys} />
        <Route path="/playlist-import" component={PlaylistImport} />
        <Route path="/playlist-library" component={PlaylistLibrary} />
        <Route path="/push-notifications" component={PushNotifications} />
        <Route path="/login" component={Login} />
      <Route path="/oauth/callback" component={OAuthCallback} />
        <Route path="/oauth-connections" component={OAuthConnections} />
        <Route path="/connectivity-hub" component={ConnectivityHub} />
        <Route path="/mass-invite" component={MassInvite} />
        <Route path="/rewards" component={ConnectivityRewards} />
        <Route path="/platform-connections" component={PlatformConnections} />
        <Route path="/social-apps" component={ExpandedSocialApps} />
        <Route path="/cross-app" component={CrossApp} />

        {/* License Management */}
        <Route path="/license" component={LicenseManagement} />
        <Route path="/admin/licenses" component={AdminLicensePortal} />
        <Route path="/admin" component={AdminDashboard} />
        <Route path="/admin/users" component={UserManagement} />
        <Route path="/admin/system" component={SystemSettings} />
        <Route path="/admin/external-services" component={ExternalServiceSettings} />
        <Route path="/admin/audit-logs" component={AuditLogs} />
        <Route path="/admin/moderation" component={ContentModeration} />
        <Route path="/admin/creator-catalog" component={CreatorCatalogReview} />
        <Route path="/creator-catalog" component={CreatorCatalogSubmission} />

        {/* Enhanced & Special Features */}
        <Route path="/enhanced-features" component={EnhancedFeatures} />
        <Route path="/points-advanced" component={PointsProgramAdvanced} />
        <Route path="/casting" component={Casting} />
        <Route path="/hearing-test" component={HearingTest} />
        <Route path="/subscription-info" component={Subscription} />
        <Route path="/ipfs-upload" component={IPFSUpload} />
        <Route path="/companion" component={CompanionDashboard} />
        <Route path="/companion/multiplayer" component={CompanionMultiplayer} />
        <Route path="/companion/collectible" component={CompanionCollectible} />
        <Route path="/companion/marketplace" component={PetMarketplace} />
        <Route path="/memecards" component={PetMemeCards} />
        <Route path="/memecards/market" component={PetMemeCards} />
        <Route path="/memecards/trade" component={PetMemeCards} />
        <Route path="/memecards/print" component={PetMemeCards} />
        <Route path="/privacy-policy" component={PrivacyPolicy} />
        <Route path="/terms" component={TermsAndConditions} />

        {/* Search-focused use-case pages */}
        <Route path="/learn/watch-party" component={WatchPartyLanding} />
        <Route path="/learn/shared-music-queue" component={SharedMusicQueueLanding} />
        <Route path="/learn/social-streaming" component={SocialStreamingLanding} />
        <Route path="/learn/streama-rewards" component={RewardsLanding} />

        <Route path="/stream-studio" component={StreamStudioPage} />
        <Route path="/storili" component={StoriliFeaturePage} />
        <Route path="/literature-storyteller" component={StoriliFeaturePage} />
        <Route path="/ai-book-creator" component={StoriliFeaturePage} />
        <Route path="/agent-milton" component={StoriliFeaturePage} />
        <Route path="/pet-arena-studio" component={PetArenaStudioPage} />
        <Route path="/pet-marketplace" component={PetMarketplacePage} />
        <Route path="/404" component={NotFound} />
        <Route component={NotFound} />
        </Switch>
      </FeatureRouteAccessGate>
    </Suspense>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <NavigationProvider>
        <AppRuntime>
          <PageTransition>
            <PetProvider>
              <PetCompanionOverlay />
              <Router />
            </PetProvider>
          </PageTransition>
        </AppRuntime>
      </NavigationProvider>
    </ErrorBoundary>
  );
}

export default App;
