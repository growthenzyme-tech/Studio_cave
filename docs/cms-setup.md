# Studio Cave Blog CMS Setup

The admin app uses Firebase Authentication, Cloud Firestore, and Firebase Storage. Cloudflare Workers hosts the Next.js app.

## Firebase setup

1. In Firebase Console, enable Email/Password under Authentication > Sign-in method.
2. Create a Cloud Firestore database and a Firebase Storage bucket.
3. Add a Firebase Web App and put its web configuration values in the root `.env.local` file. Next.js loads this file automatically for local development and builds. Set these names:
   - `NEXT_PUBLIC_FIREBASE_API_KEY`
   - `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
   - `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
   - `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
   - `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
   - `NEXT_PUBLIC_FIREBASE_APP_ID`
   - `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID` (optional)
   
   Keep `.env.local` out of Git. For Cloudflare deployments, separately add the same values as **Build variables**; runtime variables alone are not available when Next.js builds the app.
4. Create the admin user under Authentication > Users.
5. In Firestore, create `users/{adminUid}` with the field `role` set to `admin`. Use the exact UID shown for the user in Firebase Authentication.
6. Publish `firestore.rules` and `storage.rules` in their respective Firebase Console Rules tabs.

The admin dashboard checks the user's role document before showing the CMS. Do not create a document with `role: "admin"` for a public user.

## Cloudflare setup

Connect the GitHub repository to a Worker using Workers Builds. Set the build command to `npx opennextjs-cloudflare build` and the deploy command to `npx wrangler deploy`. Add the Firebase web config variables as build variables so the Next.js build and public blog queries can use them. For a local deploy, `npm run deploy` builds and deploys through the OpenNext Cloudflare adapter already installed in this project.

## First launch

1. Visit `/admin/login` on the deployed site and sign in with the admin user.
2. Create a draft and confirm it is absent from the public blog.
3. Publish a test article, then check `/blog` and its `/blog/{slug}` page.

Public article routes query Firestore for `published: true`; drafts are only available in the protected dashboard. Posts need a unique slug, title, description, category, featured image, introduction, and at least one content section.
