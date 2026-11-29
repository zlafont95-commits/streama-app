# MusicStream - Your Music, Your Community, Your Rewards

A modern, feature-rich music and entertainment streaming platform that brings people together through shared experiences, real-time social features, and rewarding engagement.

## 🎵 What is MusicStream?

MusicStream is a comprehensive music and entertainment platform designed for music lovers who want to discover new music, connect with friends, and earn rewards while enjoying their favorite content. With 50 million songs, music videos, podcasts, and powerful social features, MusicStream creates a vibrant community around music.

### Core Features

**Stream Everything**
- 50 million songs across all genres
- Official music videos and live performances
- Music industry podcasts and interviews
- High-quality audio streaming
- Download for offline listening

**Connect With Friends**
- Real-time friend activity feed
- Shared playlists and recommendations
- Group listening sessions
- Direct messaging
- Social sharing

**Earn Rewards**
- Points for every stream
- Bonus points for referrals (100 points per friend)
- Achievement system with unlockable rewards
- Redeem points for premium features
- Leaderboards and competitions

**Personalized Experience**
- AI-powered music recommendations
- Personalized playlists
- Listening analytics and insights
- Customizable notifications
- Cross-device sync

**Premium Subscription**
- Ad-free listening
- Offline downloads
- High-quality audio (320kbps)
- Exclusive content
- Priority support

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and pnpm
- PostgreSQL database
- Stripe account for payments
- Firebase account for analytics
- Git for version control

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/musicstream.git
cd musicstream

# Install dependencies
pnpm install

# Set up environment variables
cp .env.example .env.development
# Edit .env.development with your credentials

# Set up database
pnpm db:push

# Start development server
pnpm dev
```

The app will be available at `http://localhost:3000`

### Build for Production

```bash
# Build web assets
pnpm build

# Build for mobile (Capacitor)
npx cap copy
npx cap build
```

---

## 📁 Project Structure

```
musicstream/
├── client/                    # React frontend
│   ├── src/
│   │   ├── pages/            # Page components
│   │   ├── components/       # Reusable UI components
│   │   ├── hooks/            # Custom React hooks
│   │   ├── lib/              # Utility functions
│   │   ├── contexts/         # React contexts
│   │   └── App.tsx           # Main app component
│   └── public/               # Static assets
├── server/                    # Backend API
│   ├── routers/              # tRPC route handlers
│   ├── db.ts                 # Database connection
│   └── index.ts              # Server entry point
├── drizzle/                  # Database schema
│   └── schema.ts             # Table definitions
├── shared/                   # Shared types
│   └── const.ts              # Constants
├── DEPLOYMENT_GUIDE.md       # App store deployment
├── COPYWRITING_GUIDE.md      # Copy and content standards
├── ENV_SETUP.md              # Environment configuration
└── package.json              # Dependencies
```

---

## 🎯 Key Features Explained

### Music Streaming (`/music`)
Browse and stream from 50 million songs. Features include:
- Search by song, artist, or album
- Curated playlists and recommendations
- Trending and new releases
- Personalized "For You" section
- Offline download capability

### Music Videos (`/videos`)
Watch official music videos and live performances:
- Official artist music videos
- Live concert recordings
- Behind-the-scenes content
- Artist interviews
- Curated video collections

### Podcasts (`/podcasts`)
Discover podcasts about music and culture:
- Music industry insights
- Artist interviews and stories
- Music production tutorials
- Entertainment news
- Community discussions

### Social Features (`/streaming-groups`, `/chat`)
Connect with friends and build community:
- Real-time friend activity feed
- Group listening sessions
- Shared playlists
- Direct messaging
- Friend recommendations

### Points & Rewards (`/points`)
Earn points and unlock exclusive rewards:
- 1 point per song streamed
- 100 points per friend referral
- 50 bonus points for referred friends
- Achievement unlocks
- Leaderboards

### Referral Program (`/referrals`)
Share MusicStream and earn rewards:
- Generate unique referral link
- Track referred friends
- Earn 100 points per successful referral
- View top referrers
- Unlock referral bonuses

### Notifications (`/notifications`)
Stay updated with personalized alerts:
- Friend activity notifications
- New music releases
- Achievement unlocks
- Referral bonuses
- System announcements

### Analytics (`/analytics`, `/payment-analytics`, `/live-metrics`)
Track your usage and app performance:
- Listening statistics
- Top artists and songs
- Revenue metrics
- Conversion tracking
- Real-time engagement metrics

### Payment Processing (`/products`, `/checkout`, `/subscription`)
Secure payment and subscription management:
- Multiple subscription tiers
- Points packages for purchase
- Stripe integration
- Payment history
- Subscription management

---

## 💳 Payment Integration

### Stripe Setup

MusicStream uses Stripe for secure payment processing:

**Test Mode** (Development)
```
Publishable Key: pk_test_...
Secret Key: sk_test_...
Test Card: 4242 4242 4242 4242
```

**Live Mode** (Production)
```
Publishable Key: pk_live_...
Secret Key: sk_live_...
```

### Subscription Tiers

| Plan | Price | Features |
|------|-------|----------|
| Free | Free | Limited streaming, ads |
| Premium Monthly | $9.99/month | Unlimited streaming, offline, no ads |
| Premium Yearly | $99.99/year | Save 15%, all Premium features |

### Points Packages

| Package | Price | Points |
|---------|-------|--------|
| Starter | $0.99 | 100 points |
| Popular | $4.99 | 500 points |
| Ultimate | $9.99 | 1000 points |

---

## 🔐 Security & Privacy

### Data Protection

- **Encryption**: All data transmitted over HTTPS
- **Payment Security**: PCI-DSS compliant with Stripe
- **Password Security**: Bcrypt hashing with salt
- **Session Management**: JWT tokens with expiration
- **Database Security**: PostgreSQL with SSL

### Privacy Policy

MusicStream respects user privacy:
- No data sold to third parties
- Transparent data collection
- User control over notifications
- Easy account deletion
- GDPR and CCPA compliant

### Permissions

The app requests only necessary permissions:
- **Audio**: Play music and podcasts
- **Storage**: Download for offline listening
- **Contacts**: Optional for friend discovery
- **Location**: Optional for local events
- **Notifications**: For alerts and updates

---

## 📊 Database Schema

### Key Tables

**users**
- User accounts and profiles
- Authentication credentials
- Subscription status
- Points balance

**songs**
- Music catalog
- Artist information
- Album details
- Streaming metadata

**playlists**
- User-created playlists
- Shared playlists
- Collaborative playlists

**payments**
- Payment transactions
- Subscription records
- Points purchases

**notifications**
- User notifications
- Notification preferences
- Delivery status

**referrals**
- Referral relationships
- Referral codes
- Bonus tracking

---

## 🧪 Testing

### Run Tests

```bash
# Run all tests
pnpm test

# Run specific test file
pnpm test -- payments.test.ts

# Watch mode
pnpm test:watch

# Coverage report
pnpm test:coverage
```

### Test Coverage

- ✅ 99+ unit tests
- ✅ Payment processing tests
- ✅ Authentication tests
- ✅ Analytics tests
- ✅ Web search tests
- ✅ Notification tests

---

## 📱 Mobile Deployment

### iOS Deployment

```bash
# Prepare for iOS
npx cap add ios
npx cap copy ios

# Open in Xcode
npx cap open ios

# Build and submit to App Store
# See DEPLOYMENT_GUIDE.md for detailed steps
```

### Android Deployment

```bash
# Prepare for Android
npx cap add android
npx cap copy android

# Build release APK/AAB
cd android && ./gradlew bundleRelease

# Submit to Google Play
# See DEPLOYMENT_GUIDE.md for detailed steps
```

---

## 🌐 Web Deployment

### Vercel (Recommended)

```bash
# Deploy to Vercel
vercel deploy

# Set environment variables in Vercel dashboard
# Push to main branch for automatic deployment
```

### Docker

```bash
# Build Docker image
docker build -t musicstream .

# Run container
docker run -p 3000:3000 musicstream

# Deploy to cloud (AWS, GCP, Azure, etc.)
```

### Environment Variables

See `ENV_SETUP.md` for complete configuration guide.

---

## 📚 Documentation

- **[DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)** - Complete app store deployment guide
- **[DEPLOYMENT_CHECKLIST.md](./DEPLOYMENT_CHECKLIST.md)** - Quick deployment checklist
- **[COPYWRITING_GUIDE.md](./COPYWRITING_GUIDE.md)** - Copy and content standards
- **[ENV_SETUP.md](./ENV_SETUP.md)** - Environment configuration
- **[API Documentation](./server/README.md)** - Backend API reference

---

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Standards

- Follow the copywriting guide for all user-facing text
- Write tests for new features
- Update documentation
- Use TypeScript for type safety
- Follow existing code style

---

## 🐛 Bug Reports

Found a bug? Please report it:

1. Check if the issue already exists
2. Provide detailed reproduction steps
3. Include screenshots or videos
4. Mention your device and OS version
5. Share relevant error messages

---

## 💬 Support

### Getting Help

- **Documentation**: Check our guides and FAQ
- **GitHub Issues**: Report bugs and request features
- **Email**: support@musicstream.com
- **Discord**: Join our community server

### FAQ

**Q: Is MusicStream free?**
A: Yes! Start with our free plan. Premium subscriptions are optional.

**Q: How do I earn points?**
A: Stream music (1 point per song), refer friends (100 points), and unlock achievements.

**Q: Can I use MusicStream offline?**
A: Yes, with Premium. Download songs and listen anywhere.

**Q: How is my data protected?**
A: We use industry-standard encryption and never sell your data.

**Q: Can I cancel my subscription?**
A: Yes, cancel anytime with no penalties.

---

## 📈 Roadmap

### Current Version (1.0)
- ✅ Music streaming
- ✅ Social features
- ✅ Points and rewards
- ✅ Payment processing
- ✅ Real-time metrics

### Upcoming Features
- 🔜 Live radio stations
- 🔜 Concert tickets integration
- 🔜 Artist merchandise store
- 🔜 Music production tools
- 🔜 AI DJ feature
- 🔜 Spatial audio support

---

## 📄 License

MusicStream is licensed under the MIT License. See [LICENSE](./LICENSE) for details.

---

## 🙏 Acknowledgments

Built with:
- **React 19** - UI framework
- **Tailwind CSS 4** - Styling
- **tRPC** - Type-safe API
- **Drizzle ORM** - Database
- **Stripe** - Payments
- **Firebase** - Analytics & notifications
- **Capacitor** - Mobile framework

---

## 📞 Contact

- **Website**: https://musicstream.com
- **Email**: hello@musicstream.com
- **Twitter**: @MusicStreamApp
- **Instagram**: @MusicStreamApp
- **Discord**: https://discord.gg/musicstream

---

## 🎉 Get Started

1. **Download the app** from [App Store](https://apps.apple.com/app/musicstream) or [Google Play](https://play.google.com/store/apps/details?id=com.musicstream.app)
2. **Create your account** - Free, no credit card required
3. **Start streaming** - Explore 50 million songs
4. **Connect with friends** - See what they're listening to
5. **Earn rewards** - Get points and unlock exclusive features

**Welcome to MusicStream. Let's make music social.** 🎵

---

**Last Updated**: November 2024
**Version**: 1.0.0


---

## ⚠️ PROPRIETARY AND CONFIDENTIAL

**This documentation is part of MusicStream (Streama), which is the sole and exclusive property of Zachary Lafontaine.**

All code, features, files, and intellectual property are proprietary and confidential. Unauthorized access, use, modification, reproduction, or distribution is strictly prohibited.

**© 2026 Zachary Lafontaine. All rights reserved.**

For licensing inquiries, contact: zlafont95@gmail.com

---
