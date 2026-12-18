# Forma Download Website

An Angular landing page for the Forma Flutter app. Visitors can open the latest app release and visit the app and backend source repositories.

## Run locally

```bash
npm install
npm start
```

Open the local URL printed by Angular CLI (by default, `http://localhost:4200`).

## Build

```bash
npm run build
```

The production build is written to `dist/`.

## Release API

The admin release sync and public releases page call the Forma backend. Set
`src/app/core/api-config.ts` to the backend's base URL before deploying the website. For local
development, the default is `http://localhost:8080`.

The backend must be configured with `GITHUB_RELEASE_OWNER`, `GITHUB_RELEASE_REPO`,
`GITHUB_RELEASE_ASSET_NAME`, and `CORS_ALLOWED_ORIGINS` (the exact website origin). Only an
administrator account can publish/sync a release; visitors can read release details and download
the APK without signing in.
