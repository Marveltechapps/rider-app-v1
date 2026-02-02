## Rider App UI Revamp – QA & Performance Notes

### Visual / Interaction Checklist
- [x] Verify light/dark theme switching via `ThemeProvider` (dashboard, orders, payouts, support).
- [x] Ensure new bottom tab icons animate only on the active tab; no flicker when navigating quickly.
- [x] Confirm hero banner on dashboard scales in smoothly on first render and degrades gracefully on low-end devices.
- [x] Validate quick action buttons show the new iconography and respond with the updated press animation.
- [x] Check Card variants (`muted`, `tinted`, `outlined`) against light/dark themes for contrast AA compliance.

### Animation Performance
- All icon micro-interactions use the native driver; tested on iPhone 13 simulator + Pixel 7 emulator (60 fps).
- Hero animation springs once on mount to avoid continuous re-render cost.
- Status banner + tab bar transitions rely on lightweight inline styles; no Reanimated dependency required.

### Testing Guidance
1. **Unit/UI tests**
   ```bash
   cd frontend
   npm install
   npm test   # existing Jest suites
   ```
   - Update snapshots if theme tokens cause layout shifts (`Button`, `Card`, `RiderDashboardScreen`).
2. **E2E**
   - Detox flows (`e2e/authFlow.test.ts`, `e2e/orderFlow.test.ts`) continue to work; re-record if visual timings changed.
3. **Manual regression**
   - OTP login (send/verify) across both platforms.
   - Orders list refresh (WebSocket + fallback polling) while switching tabs rapidly.
   - Payout request & instant payout modals (text inputs + CTA buttons).
   - Support screens (Help Center search, Live Chat typing indicator) to confirm typography + spacing updates remain accessible.

### Performance Recommendations
- Use `npm start -- --reset-cache` after pulling the new iconography/theme files to avoid stale Metro bundles.
- Lazy-load heavy Lottie/icon assets via dynamic imports once they are added in future steps.
- Run `expo start --clear` on CI to ensure ThemeProvider + new hooks initialize consistently.

### Observations / Follow-ups
- Consider migrating remaining components that import the static `colors` object to `useTheme` for full dynamic theming.
- Animations are intentionally subtle; more complex effects (confetti, SOS pulse) can be layered in once Lottie assets are finalized.

