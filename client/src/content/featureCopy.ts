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
 * Last Updated: April 17, 2026
 */

/**
 * Streama Feature Copywriting
 * Comprehensive descriptions for all platform features
 */

export const BRAND_COPY = {
  tagline: "Your Music. Your People. One Platform.",
  mission: "Streama unifies your entire music universe—connecting every platform, every friend, and every beat into one seamless experience.",
  vision: "We believe music is better together. That's why we built the world's first truly connected music platform."
};

export const HERO_COPY = {
  headline: "All Your Music. All Your Friends. All Connected.",
  subheadline: "Stream from Spotify, YouTube, Apple Music, and more—all in one place. Invite friends from any platform. Earn rewards for every connection.",
  cta: "Start Streaming Free"
};

// ============================================
// CORE FEATURES
// ============================================

export const CONNECTIVITY_HUB_COPY = {
  title: "Connectivity Hub",
  tagline: "Seamless Auto-Sync Across Every Platform",
  description: "Your music library shouldn't be scattered across a dozen apps. The Connectivity Hub brings everything together—automatically syncing your playlists, liked songs, and listening history from Spotify, YouTube Music, Apple Music, SoundCloud, Deezer, Tidal, and more. One dashboard. Zero effort.",
  features: [
    {
      title: "Real-Time Auto-Sync",
      description: "Set it and forget it. Your libraries sync automatically every 5-30 minutes, keeping everything up-to-date without lifting a finger."
    },
    {
      title: "Unified Library",
      description: "Browse all your music in one place. We match tracks across platforms so you never lose a song, even if you switch services."
    },
    {
      title: "Health Metrics Dashboard",
      description: "See exactly how connected you are. Monitor sync status, connection health, and cross-platform matches at a glance."
    },
    {
      title: "Smart Recommendations",
      description: "Get personalized suggestions based on your combined listening history across all platforms—not just one."
    }
  ],
  stats: {
    platforms: "14+ Platforms Supported",
    syncTime: "Auto-sync every 5 minutes",
    uptime: "99.9% Connection Uptime"
  }
};

export const MASS_INVITE_COPY = {
  title: "Mass Invite",
  tagline: "Invite Anyone, Anywhere, From Any Platform",
  description: "Music is meant to be shared. With Mass Invite, discover music lovers near you and send invites directly through Discord, Twitter, Instagram, TikTok, Facebook, and more. Set your radius, choose your platforms, and grow your music community in seconds.",
  features: [
    {
      title: "Location-Based Discovery",
      description: "Find music fans within 5 to 100 kilometers of you. See who's nearby, what they're listening to, and invite them to connect."
    },
    {
      title: "Multi-Platform Invites",
      description: "Send invites through Discord DMs, Twitter messages, Instagram, TikTok, Facebook, and more—all from one place."
    },
    {
      title: "Smart Templates",
      description: "Platform-optimized invite messages that feel personal, not spammy. Customize or use our high-converting defaults."
    },
    {
      title: "Invite Tracking",
      description: "See who accepted, who's pending, and track your success rate. Every accepted invite earns you bonus points."
    }
  ],
  stats: {
    platforms: "11 Invite Platforms",
    radius: "5-100km Range",
    bonus: "+50 Points Per Accept"
  }
};

export const REWARDS_COPY = {
  title: "Rewards & Achievements",
  tagline: "Get Rewarded for Being Connected",
  description: "Every connection counts. Earn points for linking platforms, syncing your library, inviting friends, and maintaining streaks. Climb from Bronze to Diamond tier, unlock exclusive achievements, and save up to 25% on your subscription.",
  features: [
    {
      title: "Tier Progression",
      description: "Rise through Bronze, Silver, Gold, Platinum, and Diamond tiers. Each tier unlocks higher point multipliers and bigger subscription discounts."
    },
    {
      title: "Streak Multipliers",
      description: "Stay active and watch your multiplier grow—up to 3x points for consistent daily engagement. Miss a day? Your streak resets."
    },
    {
      title: "15+ Achievements",
      description: "Unlock badges for milestones like 'Platform Master' (5 connections), 'Influencer' (10 accepted invites), and 'Streak Legend' (100-day streak)."
    },
    {
      title: "Subscription Discounts",
      description: "Your loyalty pays off. Diamond members save 25% on all subscription plans—that's real money back in your pocket."
    }
  ],
  tiers: [
    { name: "Bronze", points: "0+", multiplier: "1.0x", discount: "0%" },
    { name: "Silver", points: "1,000+", multiplier: "1.1x", discount: "5%" },
    { name: "Gold", points: "5,000+", multiplier: "1.25x", discount: "10%" },
    { name: "Platinum", points: "15,000+", multiplier: "1.5x", discount: "15%" },
    { name: "Diamond", points: "50,000+", multiplier: "2.0x", discount: "25%" }
  ]
};

// ============================================
// COMMUNICATION FEATURES
// ============================================

export const CHAT_COPY = {
  title: "Live Chat",
  tagline: "Message Anyone From Any Platform",
  description: "Break down the walls between platforms. Chat with friends whether they came from Discord, Twitter, Spotify, or anywhere else. Real-time messaging with music sharing, reactions, and seamless cross-platform invites.",
  features: [
    {
      title: "Cross-Platform Messaging",
      description: "Your Discord friends, Twitter followers, and Spotify connections—all in one inbox. No more switching apps to stay connected."
    },
    {
      title: "Music Sharing",
      description: "Drop a track into any conversation. Recipients can preview and play instantly, regardless of their streaming platform."
    },
    {
      title: "Smart Presence",
      description: "See what your friends are listening to in real-time. Their current track shows right in the chat—tap to listen along."
    },
    {
      title: "Invite From Chat",
      description: "Invite anyone to video chat, group sessions, or streaming rooms directly from your conversation. One tap, instant connection."
    }
  ]
};

export const VIDEO_CHAT_COPY = {
  title: "Video Chat",
  tagline: "Face-to-Face, Beat-to-Beat",
  description: "Sometimes you need more than text. Jump into crystal-clear video calls with any friend from any connected platform. Share your screen, listen together, and react in real-time.",
  features: [
    {
      title: "HD Video Calls",
      description: "Crystal-clear 1080p video with adaptive quality. Whether you're on fiber or mobile data, we keep you connected."
    },
    {
      title: "Listen Together",
      description: "Sync your music during video calls. Both of you hear the same track at the same moment—perfect for sharing discoveries."
    },
    {
      title: "Screen Sharing",
      description: "Show off your playlists, share music videos, or walk through your library. Full-screen sharing with audio included."
    },
    {
      title: "Cross-Platform Invites",
      description: "Invite anyone from Discord, Twitter, Instagram, or any connected platform. They don't need an account to join—just click the link."
    }
  ]
};

export const GROUP_VIDEO_COPY = {
  title: "Group Video Chat",
  tagline: "Your Crew, Your Music, Your Room",
  description: "Bring up to 10 friends together in one video room. Host listening parties, react to new releases together, or just hang out with music in the background. Invite from any platform—everyone's welcome.",
  features: [
    {
      title: "Up to 10 Participants",
      description: "Room for your whole crew. See everyone's video, hear everyone's reactions, and share the music experience together."
    },
    {
      title: "Listening Parties",
      description: "Queue up tracks and albums for the group. Everyone hears the same thing at the same time—perfect for album drops and new releases."
    },
    {
      title: "Reaction Overlays",
      description: "Fire emojis, heart eyes, mind-blown faces—react in real-time and see your reactions float across the screen."
    },
    {
      title: "Universal Invites",
      description: "Send invites through Discord, Twitter, Instagram, TikTok, WhatsApp, or direct link. Anyone can join from any platform."
    }
  ]
};

// ============================================
// PLATFORM INTEGRATIONS
// ============================================

export const PLATFORM_INTEGRATIONS_COPY = {
  title: "Platform Integrations",
  tagline: "Connect Everything. Miss Nothing.",
  description: "Streama integrates with 14+ platforms to create the most connected music experience on the planet. Link your accounts once, and we handle the rest.",
  platforms: [
    {
      name: "Spotify",
      description: "Sync your entire Spotify library—playlists, liked songs, recently played, and top artists. Get recommendations based on your Spotify history.",
      features: ["Full library sync", "Playlist import/export", "Listening history", "Top artists & tracks"]
    },
    {
      name: "YouTube Music",
      description: "Connect your YouTube Music account to sync playlists, liked videos, and subscriptions. Watch music videos right in Streama.",
      features: ["Playlist sync", "Video playback", "Subscription sync", "Watch history"]
    },
    {
      name: "Apple Music",
      description: "Bring your Apple Music library into the fold. Sync playlists, favorites, and personalized recommendations.",
      features: ["Library sync", "Playlist import", "For You recommendations", "Recently added"]
    },
    {
      name: "Discord",
      description: "The ultimate social integration. See what your Discord friends are playing, invite them to sessions, and share music in servers.",
      features: ["Friends list sync", "Server integration", "Rich presence", "Direct invites"]
    },
    {
      name: "Twitter/X",
      description: "Connect with the music community on Twitter. Invite followers, share what you're listening to, and discover trending tracks.",
      features: ["Follower discovery", "DM invites", "Share to timeline", "Trending music"]
    },
    {
      name: "Instagram",
      description: "Find music lovers in your Instagram network. Send invites via DM and share your listening activity to Stories.",
      features: ["Follower sync", "DM invites", "Story sharing", "Music discovery"]
    },
    {
      name: "TikTok",
      description: "Tap into TikTok's music-loving community. Discover trending sounds and invite creators to your music sessions.",
      features: ["Sound discovery", "Creator invites", "Trending tracks", "Profile sync"]
    },
    {
      name: "SoundCloud",
      description: "For the underground and independent music lovers. Sync your SoundCloud likes, reposts, and playlists.",
      features: ["Track sync", "Playlist import", "Reposts", "Following sync"]
    },
    {
      name: "Deezer",
      description: "Bring your Deezer favorites and Flow recommendations into Streama for a unified listening experience.",
      features: ["Library sync", "Flow integration", "Playlist import", "Favorites"]
    },
    {
      name: "Tidal",
      description: "For audiophiles who demand the best. Sync your Tidal library and enjoy Master quality recommendations.",
      features: ["HiFi library sync", "Playlist import", "Master quality", "Mixes"]
    },
    {
      name: "Twitch",
      description: "Connect with the streaming community. See what streamers are playing and invite them to music sessions.",
      features: ["Followed channels", "Live notifications", "Clip sharing", "Streamer invites"]
    },
    {
      name: "Facebook",
      description: "Reconnect with friends through music. Invite Facebook friends and share your listening activity.",
      features: ["Friends sync", "Event invites", "Group sharing", "Messenger invites"]
    },
    {
      name: "GitHub",
      description: "For the developer community. Show off your coding playlist and connect with fellow dev music lovers.",
      features: ["Profile sync", "Repo playlists", "Developer community", "Coding music"]
    },
    {
      name: "Google",
      description: "Sync your Google contacts and calendar for smart music recommendations based on your schedule.",
      features: ["Contact sync", "Calendar integration", "Smart suggestions", "Google Meet invites"]
    }
  ]
};

// ============================================
// STREAMING FEATURES
// ============================================

export const STREAMING_COPY = {
  music: {
    title: "Music Streaming",
    tagline: "Every Song. Every Platform. One Player.",
    description: "Access millions of tracks from all your connected platforms through one beautiful player. Create cross-platform playlists, discover new music, and never miss a beat.",
    features: [
      "Unified playback across all platforms",
      "Cross-platform playlist creation",
      "Personalized discovery based on all your listening",
      "Lyrics display and karaoke mode",
      "High-quality audio up to lossless"
    ]
  },
  video: {
    title: "Video Streaming",
    tagline: "Music Videos, Live Performances, and More",
    description: "Watch music videos, live concerts, and behind-the-scenes content from YouTube, Vevo, and more—all without leaving Streama.",
    features: [
      "Music video playback",
      "Live concert streams",
      "Artist documentaries",
      "Lyric videos",
      "Picture-in-picture mode"
    ]
  },
  podcasts: {
    title: "Podcasts",
    tagline: "Music Talk, Artist Interviews, Industry Insights",
    description: "Discover podcasts about music, artists, and the industry. Sync your podcast subscriptions and pick up where you left off.",
    features: [
      "Music-focused podcast discovery",
      "Cross-platform sync",
      "Episode bookmarking",
      "Variable playback speed",
      "Sleep timer"
    ]
  }
};

// ============================================
// SOCIAL FEATURES
// ============================================

export const SOCIAL_COPY = {
  feed: {
    title: "Social Feed",
    tagline: "See What Your World Is Playing",
    description: "A real-time feed of what your friends are listening to across all platforms. React, comment, and discover new music through the people you trust.",
    features: [
      "Real-time listening activity",
      "Cross-platform friend activity",
      "React and comment on tracks",
      "Share to your feed",
      "Trending among friends"
    ]
  },
  groups: {
    title: "Streaming Groups",
    tagline: "Listen Together, Anywhere",
    description: "Create or join groups to listen to music together in perfect sync. Host listening parties, discuss new releases, and share the experience.",
    features: [
      "Synchronized playback",
      "Group chat",
      "Shared queue",
      "DJ rotation",
      "Listening history"
    ]
  },
  friends: {
    title: "Friend Sync",
    tagline: "All Your Friends, One Place",
    description: "Import friends from every connected platform. See who's on Streama, who's listening now, and who you should invite.",
    features: [
      "Cross-platform friend import",
      "Online status",
      "Listening activity",
      "Mutual connections",
      "Friend suggestions"
    ]
  }
};

// ============================================
// SPECIAL FEATURES
// ============================================

export const SPECIAL_FEATURES_COPY = {
  hearingTest: {
    title: "Hearing Test",
    tagline: "Personalized Audio, Scientifically Tuned",
    description: "Take our quick hearing assessment and get a personalized audio profile. We'll optimize your listening experience based on your unique hearing.",
    features: [
      "5-minute hearing assessment",
      "Personalized EQ profile",
      "Age-adjusted optimization",
      "Hearing health tracking",
      "Professional recommendations"
    ]
  },
  casting: {
    title: "Device Casting",
    tagline: "Play Anywhere, Control Everywhere",
    description: "Cast your music to any compatible device—smart speakers, TVs, gaming consoles, and more. Control playback from your phone or computer.",
    features: [
      "Chromecast support",
      "AirPlay 2 compatible",
      "Spotify Connect",
      "Multi-room audio",
      "Remote control"
    ]
  },
  voiceCommands: {
    title: "Voice Commands",
    tagline: "Hands-Free Music Control",
    description: "Control your music with your voice. Play, pause, skip, search, and more—all without touching your device.",
    commands: [
      '"Play next song"',
      '"Play video"',
      '"Go to dashboard"',
      '"Pause music"',
      '"Skip track"',
      '"Play [artist name]"',
      '"Add to playlist"'
    ]
  }
};

// ============================================
// SUBSCRIPTION & PRICING
// ============================================

export const SUBSCRIPTION_COPY = {
  free: {
    name: "Free",
    tagline: "Get Started",
    price: "$0",
    description: "Everything you need to start connecting your music world.",
    features: [
      "Connect up to 3 platforms",
      "Basic library sync",
      "Text chat",
      "Earn points & rewards",
      "Ad-supported streaming"
    ]
  },
  premium: {
    name: "Premium",
    tagline: "Unlock Everything",
    price: "$9.99/mo",
    description: "The full Streama experience with unlimited connections and features.",
    features: [
      "Unlimited platform connections",
      "Real-time auto-sync",
      "Video chat & group video",
      "Mass invite (unlimited)",
      "Ad-free streaming",
      "Priority support",
      "Exclusive achievements"
    ]
  },
  family: {
    name: "Family",
    tagline: "Share the Music",
    price: "$14.99/mo",
    description: "Premium for up to 6 family members. Everyone gets their own profile.",
    features: [
      "Everything in Premium",
      "Up to 6 accounts",
      "Family mix playlists",
      "Parental controls",
      "Shared family library"
    ]
  }
};

// ============================================
// CALL TO ACTION COPY
// ============================================

export const CTA_COPY = {
  signup: {
    headline: "Ready to Connect Your Music?",
    subheadline: "Join millions of music lovers who've unified their streaming experience.",
    button: "Get Started Free"
  },
  upgrade: {
    headline: "Unlock the Full Experience",
    subheadline: "Go Premium for unlimited connections, video chat, and ad-free streaming.",
    button: "Upgrade to Premium"
  },
  invite: {
    headline: "Music Is Better Together",
    subheadline: "Invite your friends and earn bonus points for every connection.",
    button: "Start Inviting"
  }
};

export default {
  BRAND_COPY,
  HERO_COPY,
  CONNECTIVITY_HUB_COPY,
  MASS_INVITE_COPY,
  REWARDS_COPY,
  CHAT_COPY,
  VIDEO_CHAT_COPY,
  GROUP_VIDEO_COPY,
  PLATFORM_INTEGRATIONS_COPY,
  STREAMING_COPY,
  SOCIAL_COPY,
  SPECIAL_FEATURES_COPY,
  SUBSCRIPTION_COPY,
  CTA_COPY
};
