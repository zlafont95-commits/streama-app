# Streama × DEX Personal CRM — Integration Outreach

**Subject:** Exploring a consent-first relationship integration between DEX and Streama

Hello DEX team,

I am building **Streama**, a consumer social music, video, and podcast platform that combines discovery, playlists, collaborative listening, messaging, creator community features, and companion-based engagement.

I am reaching out because DEX’s relationship-centered personal CRM approach—bringing contacts, notes, reminders, and follow-up context into one place—appears complementary to Streama’s social and community experiences. Rather than trying to combine two products into a single application, I believe there may be a strong, user-consented integration opportunity: DEX could remain the member’s relationship system of record, while Streama could offer optional ways to recognize and deepen music, creator, and community relationships inside our platform.

A narrowly scoped integration could help a Streama member identify existing contacts who also choose to use Streama, organize creator, collaborator, or event relationships, and receive private follow-up reminders around mutually meaningful music moments or community activity. Any integration would need to be explicitly opt-in, use least-privilege access, avoid syncing private messages or listening history by default, and provide clear disconnect, deletion, and data-portability controls.

We would welcome a short discovery call to understand whether DEX offers an appropriate partner or integration path, including authentication, consent and scopes, contact matching, rate limits, user-managed data controls, and commercial or developer-program requirements. We are especially interested in a small pilot that protects user privacy and keeps both products independently useful even when the integration is disconnected.

If this is relevant, please let me know the appropriate next step and any technical or partnership material you would like us to review before speaking.

Best regards,

**Zachary Lafontaine**  
Founder, Streama  
zlafont95@gmail.com

---

## Integration Principles for Discussion

| Principle | Streama position |
|---|---|
| Product boundary | DEX and Streama remain separate products; any connection is optional and user-controlled. |
| Consent | Connection occurs only through a user-initiated authorization flow with clear scopes. |
| Data minimization | No private messages, listening history, companion data, or sensitive relationship notes are imported by default. |
| Matching | Any relationship/contact matching must use a provider-approved method and must not expose non-participating contacts. |
| Control | Members can review, disconnect, delete integration data, and request portability according to the agreed integration design. |
| Security | Credentials and refresh tokens remain server-side; Streama clients receive no DEX secrets. |

## Discovery Questions

1. Does DEX have a partner, developer, or API program appropriate for an opt-in relationship-context integration?
2. Which authentication flows, scopes, consent screens, and rate limits would apply?
3. Is there an approved method for privacy-safe matching of users who independently connect both products?
4. Which contact, note, reminder, and timeline fields may be accessed, and what deletion/export requirements apply?
5. Is a sandbox or pilot environment available for an initial consent and privacy review?

**Reference:** DEX describes its product as a personal CRM that centralizes relationships with reminders, notes, timelines, and follow-up workflows. [1]

**Copyright © 2026 Zachary Lafontaine. All rights reserved.**

[1]: https://getdex.com/ "Dex: Personal CRM for your relationships"
