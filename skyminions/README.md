# SkyMinions

Profit calculator for Hypixel SkyBlock minions. Pick any minion, set its tier, fuel and upgrades, and see
the items it makes per day, what it costs to run, and the profit, using live Bazaar prices.

Two builds come from the same source:

- **local**: runs on your computer with Node.js and reads your API key from a file.
- **cloudflare**: a static site plus one Pages Function that holds the API key as a secret.

## Build

```bash
npm run build     # creates dist/local and dist/cloudflare
npm test          # runs the tests (no network needed)
```

Node.js 18 or newer is required.

## Local version

1. Run `npm run build`, then open the `dist/local` folder.
2. Copy `config.example.json` to `config.json` and put your key in it:

   ```json
   {
     "hypixelApiKey": "your-key-here",
     "disableProfileLookup": false
   }
   ```

3. Start it with `node server.js`.
4. Open http://127.0.0.1:3000

Bazaar prices work without a key. The key is only used for the profile lookup in Settings. You can also set
the `HYPIXEL_API_KEY` environment variable instead of using the file. The server only listens on your own computer.

## Cloudflare Pages version

The key is stored as a secret in Cloudflare, so it is never in the files and never shown to visitors.

1. Run `npm run build`.
2. Deploy from inside `dist/cloudflare`, so the `functions` folder is found:

   ```bash
   cd dist/cloudflare
   npx wrangler pages deploy public --project-name skyminions
   ```

3. In the Cloudflare dashboard, open the project, then Settings, then Variables and Secrets, and add a **secret**
   named `HYPIXEL_API_KEY`. Redeploy after adding it.
4. Optional: set `DISABLE_PROFILE_LOOKUP` to `true` to turn off the profile lookup on the public site. Each
   lookup uses your key, so this stops visitors from using up your quota.

For local testing with wrangler, copy `dev.vars.example` to `.dev.vars` and fill it in. Do not commit that file.

This build has not been deployed from here. If the `/api` routes return 404 after deploying, check that the
`functions` folder sits next to the `public` folder.

## What it covers

- **Minions:** 59 built-in minions (farming, mining, combat, foraging, fishing) plus the Inferno Minion with its
  fuel and rare-drop system. Anything else can be added as a custom type in Settings.
- **Fuels:** all speed fuels, Catalyst, Hyper Catalyst, Tasty Cheese, Thorny Vines, Dayswitch, Nightswitch,
  and the 15 Inferno fuels with full crafting recipes (craft or buy, whichever is cheaper).
- **Upgrades:** Minion Expander, Flycatcher, Diamond Spreading, Potato Spreading, Sleepy Hollow, Krampus Helmet,
  Corrupt Soil, Super Compactor 3000, Dwarven Super Compactor, Auto Smelter, Flint Shovel, Hunter Knife,
  Enchanted Egg, Enchanted Shears, Soulflow engines, Berberis Fuel Injector, Super Jacob Entertainment System.
  Rules such as "mob minions only" and "one per minion" are enforced.
- **Island:** Beacon, Scorched Power Crystal, Postcard, Farm/Cornucopia/Woodcutting/Mithril/Winter crystals,
  and Rising Celsius for Inferno minions.
- **Tabs:** Dashboard, Minions, Materials (everything produced and used per hour, day, week or month),
  Fuel, Prices, Settings.

## How the numbers work

- Time between actions = base time / (1 + total speed bonus). Speed bonuses add together, capped at 222%.
  Inferno fuel is the one exception: its multiplier applies on top, as base / ((1 + bonuses) x (1 + fuel)).
- Two actions make one cycle, and a cycle produces the listed items. The Harvests per action setting
  (default 0.5) controls this.
- Only the Inferno Minion's rare drops use chances. Every other drop is a fixed amount per cycle. Diamond
  Spreading and the other spreading upgrades add a chance per item harvested.
- Catalysts multiply the items a minion makes and do not change its speed.

## Sources and limits

Per-tier times and items per cycle come from GuildLB (guildlb.com/wiki/minions). Upgrades, fuels, crystals,
the Beacon, Corrupt Soil and Diamond Spreading come from the Hypixel SkyBlock Wiki. Things to know:

- The Fishing Minion's tier X time is 53 seconds on the source page, which breaks the pattern, so 43 is used.
- GuildLB lists one drop for several mob minions (for example Cow: Raw Beef only), while the wiki also lists
  extras such as Leather. Only the GuildLB amounts are used. Add a custom type if you want the extras.
- Compacting uses 160 items per enchanted item unless noted. Ratios for items not named on the source pages
  follow the game's own recipes and the Bazaar id is guessed, so check the Prices tab for rows marked Missing.
- Woodcutting and Mithril crystal bonuses (+10%) are not stated on the wiki page and are assumed.
- Corrupt Soil gives 1 Sulphur and 1 Corrupted Fragment per harvest. While the island is loaded some minions
  can make more (Slime 2, Revenant 1.83 on average); the other affected minions are treated as 1.
- Thorny Vines, Dayswitch and Nightswitch add their +20% speed but not their effect on which items are made.
- The Hypixel API can show crafted minion tiers but not placed minions.

## Files

```
src/public/        the web interface (shared by both builds)
src/core/          server logic shared by both builds (Bazaar cache, Hypixel and Mojang requests)
src/local/         local server and config example
src/cloudflare/    Pages Function and wrangler variables example
scripts/build.js   produces dist/local and dist/cloudflare
test/              automated tests
```
