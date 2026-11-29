# Streama LiveKit and Casting Production Boundary

**Copyright © 2026 Zachary Lafontaine. All rights reserved.**

## LiveKit Calls

Streama issues LiveKit join tokens exclusively from the server. A token is issued only after the authenticated account has accepted the corresponding Streama call invitation and the host has started the room. Tokens are scoped to one opaque, cryptographically generated room identifier and expire after ten minutes. LiveKit server credentials remain server-only and the configured endpoint must use secure WebSocket transport.

## Browser-Native Casting

Casting is browser-owned. Streama can request the browser’s Remote Playback or AirPlay target picker only for the current authorized media element. Streama does not scan a local network, pair devices, save user-supplied device identifiers, establish a remote session, or label a device as connected until the browser reports a state change. Google Cast sender and receiver configuration remains unavailable until provider credentials and receiver details are supplied.

## Real-Device Prerequisites

Before release, the owner must complete a two-user call on real devices and verify the secure LiveKit configuration, browser permissions, and audio/video behavior. Browser-native casting also requires testing on the intended browser/device combination with authorized playable media. These validations cannot be simulated by the application or a server-side route.
