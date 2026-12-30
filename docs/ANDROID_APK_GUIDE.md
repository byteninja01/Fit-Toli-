# FitToli — Build Android APK with Capacitor

The exact same FitToli React app runs in **two modes**:
1. **Website (landscape desktop):** 3-column layout — Left (*How to use*), Middle (*Live FitToli App*), Right (*Use & Fayda*).
2. **Mobile / Android APK (standalone):** Full-screen mobile app only (no side panels). Automatically active inside Capacitor or when opened with `?mode=app`.

## Prerequisites
- Node.js 20+
- Android Studio (with Android SDK & Java 17)

## Steps to Bundle the APK
```bash
# 1. Install Capacitor packages (one time)
npm install @capacitor/core @capacitor/cli @capacitor/android

# 2. Build the production web bundle (dist/)
npm run build

# 3. Add the Android project (one time; uses capacitor.config.json)
npx cap add android

# 4. Sync the latest web build into Android
npx cap sync android

# 5. Open in Android Studio and build APK:
#    Build -> Build Bundle(s) / APK(s) -> Build APK(s)
npx cap open android
```

Output APK location (debug build):
```text
android/app/build/outputs/apk/debug/app-debug.apk
```

## Notes
- For live two-browser/APK Supabase sync, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env.local` **before** running `npm run build`.
- Never place `GEMINI_API_KEY` inside `.env.local` with a `VITE_` prefix — the APK calls your deployed `/api/plan` server endpoint.
