# The Mythic Cloak — An Awen Moon Sanctuary (PWA + Supabase)

A ready-to-deploy Progressive Web App (PWA) for **The Mythic Cloak**, complete with:
- **Five Chambers:** The Threshold (4–4–6 breathing orb), The Oracle Chamber (16 cards across 4 decks with 3D flip), The Awen Inkwell (private & shared writing), The Living Constellation (interactive HTML5 Canvas sky), and The Lore & Hearth (Welsh folklore & somatic rituals).
- **Dynamic Crystal Resonance:** Blue Calcite, Malachite, Citrine, Labradorite, and Clear Quartz shift the twilight palette across the entire sanctuary.
- **Supabase Realtime Community Sky:** Newly planted stars and "Witness & Send Warmth" ripples sync live across everyone's phones—while private entries stay strictly on each person's own device.
- **Installable PWA:** Includes bespoke Awen Moon icons, offline caching, and full-screen standalone mode on iPhone, iPad, Android, and desktop.

---

## Launch Guide (10 Minutes, $0 Cost)

### Step 1 — Set Up the Live Community Sky in Supabase (Free Tier)
1. Go to [supabase.com](https://supabase.com) and create a free account + **New Project** (e.g., `the-mythic-cloak`).
2. In your Supabase Dashboard, open **SQL Editor → New Query**.
3. Open `supabase/schema.sql` from this folder, copy everything inside, paste it into the SQL Editor, and click **Run**.
   - This creates the `community_stars` table, sets up Row Level Security (so visitors can read/plant stars safely), adds the `send_warmth` function, turns on **Realtime**, and seeds 7 founding stars.
4. Go to **Project Settings → API** (or **Data API / API Keys**) and copy:
   - **Project URL** (looks like `https://abcdefgh.supabase.co`)
   - **Publishable Key** (or `anon` public key)

*(Note: Even if you skip Step 1 for now, the app automatically runs in **Local Sanctuary Mode** so you can test everything immediately!)*

---

### Step 2 — Deploy to Vercel (Free Hobby Plan)
1. Unzip this folder and upload it to a new **GitHub** repository (private or public).
2. Go to [vercel.com](https://vercel.com), sign in with GitHub, and click **Add New → Project**.
3. Select your `the-mythic-cloak` repository. Vercel automatically detects **Vite**.
4. Before clicking Deploy, expand **Environment Variables** and add your two Supabase keys:
   - `VITE_SUPABASE_URL` = *(your Project URL)*
   - `VITE_SUPABASE_PUBLISHABLE_KEY` = *(your Publishable / anon Key)*
5. Click **Deploy**. In about 45 seconds, your live sanctuary URL is ready!

---

### Step 3 — Install on iPhone, iPad, or Android
- **iPhone / iPad (Safari):** Open your live Vercel URL → tap the **Share** icon → tap **Add to Home Screen** → **Add**.
- **Android (Chrome):** Open your live URL → tap the **Install App** button in the top bar (or Chrome's menu → **Install app**).

---

### Step 4 — Optional: Run Locally on Your Laptop
Requires Node.js 20+:
```bash
npm install
cp .env.example .env.local
# (Optional) paste your Supabase keys into .env.local
npm run dev
```

---

### Moderation Tip
If you ever want to hide a star from the public sky, open your **Supabase Dashboard → Table Editor → `community_stars`**, find the row, and toggle `is_approved` to `false`. It disappears from the public sky immediately.
