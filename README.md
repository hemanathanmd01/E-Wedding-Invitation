# Gangashree & Sathish Wedding Invitation

A responsive Tamil-English wedding invitation for Gangashree and Sathish, featuring a temple-inspired design, animated petals, wedding details, and a shared blessing counter.

**Live invitation:** [gangashresathishweddinginvitation.vercel.app](https://gangashresathishweddinginvitation.vercel.app/)

## Features

- Responsive invitation pages with Tamil and English content
- Scroll animations and falling flower petals
- Wedding date countdown, venue details, and Google Calendar link
- Background music, sharing, and copy-address controls
- Shared “Shower Blessings” counter powered by Supabase

## Project files

- `index.html` — invitation content and page structure
- `styles.css` — layout, responsive styling, and animations
- `app.js` — interactive features and Supabase counter requests
- `assets/` — portrait and background music
- `supabase-counter.sql` — database setup for the shared counter

## Run locally

This is a static website and has no build step or package installation.

1. Start a local HTTP server in the project folder:

   ```sh
   python -m http.server 8000
   ```

   On Windows, you can also use `py -m http.server 8000`.

2. Open [http://localhost:8000](http://localhost:8000).

## Supabase setup

The shared blessing count requires the Supabase database setup:

1. Open the project’s **SQL Editor** in the Supabase Dashboard.
2. Open `supabase-counter.sql`, copy its contents into a new SQL query, and run it.
3. Reload the website. The count should load, and each successful click on **Shower Blessings** will increment it.

The Supabase project URL and **publishable** key are configured in `app.js` for browser use. A publishable key is expected to be visible in client-side code; **never use a Supabase service-role or secret key in this website**. The counter is public, so it can be incremented by visitors and is not protected against automated spam.

## Deploy with Vercel

1. Push the project files to the GitHub branch you want to deploy.
2. Import that repository into Vercel.
3. Use the static-site defaults: no build command is required, and the project root is the output directory.
4. After changing files, wait for the connected branch’s deployment to finish.

If the counter remains on “loading,” check that the deployed `/app.js` contains the current Supabase counter code and that `supabase-counter.sql` has been run in the correct Supabase project.
