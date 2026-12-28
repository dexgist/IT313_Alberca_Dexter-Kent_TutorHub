# TutorHub

TutorHub is a campus peer-tutoring app for finding sessions, booking a place, and managing a personal study schedule.

## Screens

The screenshots below were captured from the earlier local preview. The Supabase version adds login and registration screens and requires a configured backend.

| Sessions | Session details | Booking form |
| --- | --- | --- |
| ![Sessions](docs/screenshots/01-sessions.png) | ![Details](docs/screenshots/02-details.png) | ![Booking form](docs/screenshots/03-booking-form.png) |

| My Bookings | Profile | Conflict warning |
| --- | --- | --- |
| ![My Bookings](docs/screenshots/04-my-bookings.png) | ![Profile](docs/screenshots/05-profile.png) | ![Conflict](docs/screenshots/06-conflict.png) |

## Features

- Register, log in and log out with Supabase Auth. The saved session restores on restart.
- Browse sessions from Supabase, search by subject or tutor, and filter by category.
- Book with a 10-digit student ID and a topic of at least five characters. Cancel with confirmation.
- See a booking badge, a schedule grouped by weekday, and warnings for overlapping sessions.
- Check in within 200 meters of the room, or set and cancel a ten-second local test reminder.
- Choose or take a profile photo. The photo stays on the current device for that account.

## Setup

Use Node.js 24 and npm. Create a Supabase project in your own account.

1. Open its SQL editor and run [supabase/schema.sql](supabase/schema.sql). It creates the tables, policies and eight starter sessions. Replace the sample coordinates with verified campus or nearby test coordinates for check-in.
2. Copy .env.example to .env. Set EXPO_PUBLIC_SUPABASE_URL to your project URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY to the project publishable key or legacy anon key. Never use a service role key in the app. Keep .env out of Git.
3. Enable the email/password provider in Supabase Auth. If email confirmation is enabled, confirm the email before logging in. For a classroom test, use accounts you control. Do not commit passwords.
4. In Authentication → URL Configuration, add `tutorhub://auth/callback` to Redirect URLs. The mobile build uses this address to return from email confirmation. Rebuild the native app after changing the scheme in app.json. Expo Go does not register this scheme. In Expo Go, confirm the email in the browser and then log in manually.
5. Run the app from this directory.

```sh
npm install
# Windows PowerShell
Copy-Item .env.example .env
# Edit .env before starting
npx expo start
```

Use a compatible Expo Go version or a development build. Camera, location and notifications depend on device support and permissions. The app displays a setup message if the Supabase settings are missing.

## Tools and structure

- Expo and React Native render the mobile app. TypeScript checks types.
- React Navigation manages the root stack and tabs. The signed-out stack contains Login and Register. The signed-in stack contains Sessions, My Bookings and Profile, with SessionDetails and the BookSession modal above the tabs. Both detail routes take only a numeric sessionId.
- Supabase Auth manages accounts. AuthContext shares the session and loading state. The navigator waits for restoration before showing the appropriate stack.
- Supabase Postgres stores sessions and bookings. Row Level Security restricts booking reads and writes to the signed-in user's rows. The app does not filter booking queries by user ID.
- TanStack Query loads server data and refreshes booking queries after mutations. Booking cache keys include the account ID to separate cached results.
- Zustand stores search and category preferences and each account's local photo address. AsyncStorage persists these preferences and the Supabase session.
- Expo ImagePicker, Location and Notifications provide the photo, check-in and reminder features. Jest and React Native Testing Library cover utilities, cards and the Sessions screen.

## Conflict rule and enhancement

Two different sessions conflict when they occur on the same day and each starts before the other ends. Times that only touch do not conflict. The form names the existing session and offers Book anyway. The list displays Conflict on overlapping sessions.

My Bookings groups sessions by weekday and orders them by start time to make the weekly schedule easier to scan.

## Verify

```sh
npm test
npm run typecheck
```

The dependency audit reported moderate advisories through Expo's build tooling. Review `npm audit` before publishing and update compatible dependencies when fixes are available.

For a live check, register two accounts you control. Book a session with the first account, log out, and log in with the second. The second account should have no bookings from the first. Check the four booking policies in the Supabase dashboard. Verify location permissions and check-in near a configured room, and test the reminder on a supported device. Test the error and Retry view with the network disabled.

## Android preview

The development, preview and production profiles are in [eas.json](eas.json). Preview produces an APK. Configure the Expo project and set the two EXPO_PUBLIC_SUPABASE variables in the EAS environment before building.

```sh
npx eas-cli@latest login
npx eas-cli@latest build:configure
npx eas-cli@latest build --platform android --profile preview
```

Install the resulting APK and verify login and booking without a development server. The existing [local preview APK](artifacts/TutorHub-preview.apk) predates the Supabase changes and does not demonstrate the new account flow. A new build and live two-account test are still needed.

The Android profile builds Expo modules from source. This can take longer and avoids resolving their precompiled artifacts from Maven Central. The setting was added after an EAS build received HTTP 429 responses while fetching those artifacts.

## Debugging story

1. Reproduce. The first Jest screen test failed when importing AsyncStorage with a null native module.
2. Locate. The failure came from importing the persisted preferences store.
3. Explain. Jest runs without the native Android storage module.
4. Fix. Configure the AsyncStorage Jest mock in jest.setup.cjs so the screen test can run without a device.

## Submission

The course requires an original student-authored coding recording, a repository with at least 25 meaningful commits across the stages, and an installed preview. The recording must show the student and screen together while coding. Add the actual repository, video and new preview links after creating them. Do not commit credentials or claim unverified demonstrations.
