# Morelord Core

### Personal Performance

The header's **Documentation** button opens this feature's **Personal Performance** section on the Morelord Gaming website in a new browser tab: `https://morelordgaming.com/docs/morelord-core#personal-performance`.

| Foundry setting | Stored key | Low | Balanced | High |
| --- | --- | --- | --- | --- |
| Performance Mode | `core.performanceMode` | Low | Medium | Maximum |
| Maximum Framerate | `core.maxFPS` | 10 FPS | 30 FPS | 60 FPS |
| Pixel Ratio Resolution Scaling | `core.pixelRatioResolutionScaling` | Off | On | On |
| Photosensitivity Mode | `core.photosensitiveMode` | On | Off | Off |
| Zoomed Texture Antialiasing | `core.mipmap` | Off | On | On |
| Token Vision Animation | `core.visionAnimation` | Off | On | On |
| Light Source Animation | `core.lightAnimation` | Off | On | On |
| Dice So Nice: Dice visibility (when active) | Current user's Dice So Nice `settings.visibility` flag | Hide all (`none`) | Show only mine (`mine`) | Show all players' dice (`all`) |

**Game Settings → Configure Settings → Morelord Core → Personal Performance → Open Performance Setup** is available to players and GMs without an account or premium access. **Choose a performance preset** offers **Low**, **Balanced**, and **High**, with the exact values above. The seven Foundry values match the original Potato Or Not presets; Balanced corresponds to its Medium preset. No preset is selected by default; reopening selects your last applied preset. These are starting points, not a hardware benchmark or a guarantee of frame rate.

Refresh an already-open Foundry session after installing this update to register the new menu. **Open Performance Setup** remains available after dismissing the initial offer and when **Offer Performance Setup** is disabled.

**Save Changes** requires a selection and applies the seven Foundry settings above to the current browser. Low enables **Photosensitivity Mode**; Balanced and High disable it. **Zoomed Texture Antialiasing** is Foundry's name for mipmapping: smaller texture copies reduce shimmering at lower zoom levels. Reload when convenient to finish applying graphics changes; no reload is forced. Manual graphics changes remain respected on subsequent logins. **Keep My Settings** or closing the window dismisses the offer without changing graphics; reopen it from Game Settings anytime.

When Dice So Nice is active, Apply also sets that user's **Dice visibility** using its native `setVisibility` API. Low disables all Dice So Nice 3D rolls on that user's client; Balanced displays only their own; High displays all players' dice allowed by the roll's normal visibility rules. Other dice appearance, sounds, and world options are preserved. Dice So Nice may request a reload when switching to or from **Hide all**. This is an optional integration, not a dependency; inactive/absent Dice So Nice is untouched. An active version without the Dice visibility API must be updated before applying a preset. Foundry graphics remain browser-local; Dice So Nice stores this choice on the current user's world account, so that user's other sessions can share it.

**Offer Performance Setup** is a GM-only world checkbox, enabled by default. It offers setup once per browser storage profile on that Foundry server, including the GM's browser. Disabling it suppresses automatic offers while retaining the menu. The remembered preset and dismissal are intentionally client-scoped because hardware differs between players. Clearing browser storage can show the offer again. For example, start with **Low** on an older laptop, reload, then adjust Foundry's graphics settings if needed.

Inspired by Fantasy Computerworks' [Potato Or Not](https://github.com/fantasycalendar/FoundryVTT-PotatoOrNot); Core uses its own implementation and shared UI, with no dependency on that module.

Core 0.5.1 provides the shared monster cards, action pills, image links, and artwork fallback required by the accompanying Craftworks and Encounters updates. Release Core 0.5.1 before those module updates.

Core's `compendiums.organize(entries, path, {migration})` API places existing packs in a shared native folder hierarchy without changing pack/document IDs or permissions. `entries` contains `{collection, label}` objects. Placement is recorded once per pack/world; later manual moves remain respected. `compendiums.labels(entries)` applies display labels on each client, including generated world packs whose old manifest labels remain on disk. Craftworks and Game Master consume this service for the Morelord Gaming parent folder. Personal Graypes Compendium is organized separately by its own module and is not part of that hierarchy.

User-facing history and result logs must use readable text. `scripts/ui/log-formatting.js` provides `logLabel` and `logValue` for plain-text fallback formatting of structured values; prefer domain-specific sentences and resolved names when available. Escape these strings when inserting HTML. JSON remains appropriate for storage, exports, and developer diagnostics.

User-facing history and result logs must use readable text. `scripts/ui/log-formatting.js` provides `logLabel` and `logValue` for plain-text fallback formatting of structured values; prefer domain-specific sentences and resolved names when available. Escape these strings when inserting HTML. JSON remains appropriate for storage, exports, and developer diagnostics.

Shared account activation and entitlement services for Morelord Tools Foundry VTT modules.

Brand and business docs (brand guide, product guide, demo recording guide) now live in Google Drive: [Morelord Gaming](https://drive.google.com/drive/folders/1JKMCzl8f7MyNhgtuIMzCz1Y2o4_w9cC0).

## GM setup

See the Core GM product guide in [Morelord Gaming](https://drive.google.com/drive/folders/1JKMCzl8f7MyNhgtuIMzCz1Y2o4_w9cC0) for account controls, reporting preferences, Ignored Users, Locations, configuration transfer, and troubleshooting.

1. Install and enable Morelord Core.
2. Open **Game Settings → Configure Settings → Module Settings → Morelord Core**.
3. Select **Connect or Manage Account**.
4. Approve the temporary code at MorelordGaming.com. Foundry shows the code in large type. **Copy** copies it, and **Open approval page** opens the approval address if the browser blocked the automatic page.

## Token Distance Indicator

Hover over another visible token to see the distance. Players measure from one selected owned token, or from their assigned character's unique visible token when nothing is selected. GMs must select exactly one token first. Multiple selected tokens or multiple unselected tokens for the assigned character produce no readout. Distances use the nearest occupied token spaces and Foundry's grid/diagonal rules. Adjacent tokens show 5 ft on a feet-based scene, regardless of token size. Values round up to 5-unit intervals in the scene's units; gridless scenes use the nearest token footprint edges with a half-space allowance for adjacency. This is a flat map distance; elevation, walls, reach, and movement costs are not included. Hidden or unseen targets are never revealed to players.

**Token Distance Indicator** is a world checkbox under **Game Settings → Configure Settings → Morelord Core**, checked by default. Only a GM can change it, in that menu or in **Connect or Manage Account → Core Settings → Save Changes**. Every client reads the same choice. A world that has not saved it yet takes the GM's previous per-client choice, or stays checked when that GM had not saved one. Changes take effect immediately without an account or premium access. If using TheRipper's Hover Distance, disable one of the indicators to avoid duplicate readouts; Core does not change the other module's settings.

## Reaction Used

When Midi-QOL is active, it controls the reaction status and its automation. In Midi-QOL's D&D5e 6.x release line, enable **Enforce Reactions** in Midi-QOL to make its reaction status available. Core's **Reaction Used** checkbox has no effect until Midi-QOL is deactivated and the world is reloaded. The saved checkbox value is retained.

**Reaction Used** is a world checkbox under **Game Settings → Configure Settings → Morelord Core** and in **Connect or Manage Account → Core Settings**. It is checked by default. Only a GM can change it; choose **Save Changes** in the account window. No account connection or premium access is required.

While it is checked, a creature in a started combat that uses a D&D 5e activity with a reaction activation receives the **Reaction** token status. The label is **Reaction** so it fits the token HUD status grid. The colored lightning-bolt icon appears on the token and in the right-click token status effects, where it can also be toggled by hand for an opportunity attack, a readied action, or a mark that should be removed. The active GM clears the mark when that creature's turn starts. On a shared mob turn from Morelord Encounters, every token in that mob on the scene is cleared. When combat ends, or the round returns to 0, the active GM clears the mark from tokens on that scene. Other GMs and players do not clear marks. Unchecking **Reaction Used** stops automatic marking and clearing; the status stays available on the token HUD.

## Locations Manager

The Locations section of the GM product guide in [Morelord Gaming](https://drive.google.com/drive/folders/1JKMCzl8f7MyNhgtuIMzCz1Y2o4_w9cC0) explains why a place is defined once, how to set it up, and how Downtime, Craftworks, Marketplace, and Journeys use each capability and Specialty.

The built-in types are Forge, Marketplace, Library, Temple, Instructor, and Workshop. Library and Temple have no Specialty. A saved Contractor row is omitted when the location is read or saved. A saved Alchemist capability becomes the Workshop specialty `alchemist`. If that Workshop is already Any, it stays Any, and the tier is the higher of the two. The other rows on that location stay.

**Documentation** on the Locations window opens `https://morelordgaming.com/docs/morelord-core#locations` in a new browser tab. The Game Settings button is **Manage Locations**. The window title is **Morelord Locations**. The stored setting key remains `locations`.

Saved Associated Scenes remain highlighted when the editor reopens, including when the Scene list is unfocused. Click a Scene to toggle its association, then save the location.

The Settlement Type dropdown includes suggested population ranges: Hamlet (1–100), Village (101–1,000), Town (1,001–6,000), City (6,001–25,000), and Metropolis (25,001+). Road and Other have no population range. These labels provide guidance only; capability tiers remain independent of settlement size.

Instructor, Forge, and Workshop open **Select Specialty**. The window is the Select Training layout: **Search**, a **Category** list, and one button per choice. Choosing a row toggles it. A selected row stays in the option list and is marked. It is also listed under **Selected**. **Remove** and **Clear all** edit that list. **Confirm** stores it. **Cancel** discards the edit. The row summary says **Any** when nothing is selected, truncates with an ellipsis, and puts the full list in the button `title`. The saved specialty is an array of ids. A legacy single id is read as a one-item array. Empty or **Any** stores `[]` and means no restriction. A weapon that appears under both Weapons and Weapon Masteries on an Instructor uses the same id, so either choice stores it once. Capability types with no specialty catalog hide **Specialty** and keep any specialties already saved. The capability field labeled **Notes** is still stored as `source`.

A Forge specialty is the D&D 2024 equipment categories, not each weapon, armor, or weapon mastery. **Armor** covers Light Armor, Medium Armor, Heavy Armor, and Shields. **Weapons** covers Simple Weapons, Martial Weapons, their melee and ranged children, and Ammunition. A stored parent allows its children. A saved weapon, armor, or mastery id is rewritten to its category. A saved value that is not a category becomes **Any**. Smith's Tools still map to Forge through `toolCapabilityType`. That mapping is separate from the Forge category list.

A Workshop capability uses the same window. The choices are professions: Alchemist, Brewer, Calligrapher, Carpenter, Cartographer, Cobbler, Cook, Glassblower, Jeweler, Leatherworker, Mason, Painter, Potter, Tinker, Weaver, and Woodcarver. **Any** means no profession restriction. Each choice stores the dnd5e tool id, such as `cobbler` for Cobbler and `alchemist` for Alchemist. The label is only the profession. One Workshop row can include several professions. Brewer and Cook stay on Workshop. If a module registers a Tavern capability, those two move to Tavern and Tavern shows them as its specialty list. Carpenter, Mason, Calligrapher, and Cartographer stay on Workshop. Smith stays on Forge and is labeled Smith when a Workshop list includes it. A saved specialty that is not in the list stays available. `locationAllowsSpecialty(location, "alchemist")` and a capability requirement of type `alchemist` both use the Workshop specialty `alchemist`.

```js
const locations = game.modules.get("morelord-core").api.locations;
locations.toolCapabilityType("Smith's Tools"); // "forge"
locations.toolCapabilityType("Alchemist's Supplies"); // "workshop"
locations.toolCapabilityType("cobbler"); // "workshop"
locations.listWorkshopSpecialties(); // [{ id, label, capabilityType }]
```

```js
const locations = game.modules.get("morelord-core").api.locations;
const choices = locations.listTrainingSpecialties();
const instructor = locations.buildSpecialtyOptions("instructor", { current: null });
const forge = locations.buildSpecialtyOptions("forge", { current: null });
locations.locationAllowsSpecialty(location, "instructor", "ste");
locations.locationAllowsSpecialty(location, "forge", "longsword");
```

`listTrainingSpecialties()` returns the fixed D&D 2024 skills, languages, tool proficiencies, weapon proficiencies, armor proficiencies, and weapon masteries. `listForgeSpecialties()` returns the Forge equipment categories: Armor, Weapons, and their children. It does not include weapon masteries or individual weapons. Each training choice has `kind`, `id`, `label`, `category`, and `trainingValue` (`kind:id`). The lists do not read Configure Sources or compendium documents. `buildSpecialtyOptions(typeId, { choices, current })` returns `null` when that registered type has no `specialtyCatalog`, and otherwise returns grouped options. For Forge, `choices` is ignored and the category list is used. `registerCapability({ id, name, icon, supportsSpecialty, specialtyCatalog })` accepts `specialtyCatalog: "training"` for the Instructor list and `specialtyCatalog: "forge"` for the equipment categories.

`listTrainingSpecialties()` is the D&D 2024 Instructor list. It does not include the tool headings Artisan's Tools, Gaming Set, or Musical Instrument, or the vehicle proficiencies `vehicle`, `land`, and `water`. Three-Dragon Ante is `threedragon`. Studded leather armor is labeled **Studded Leather Armor** and still stores `studded`. A saved specialty that left the list stays stored and keeps its previous name in Select Specialty.

`locations.forgeCategoryKeys(item)` maps a dnd5e weapon, armor, or ammunition item to category keys, root first. A martial melee weapon returns `["weapon", "mar", "martialM"]`. Heavy armor returns `["armor", "hvy"]`. Ammunition returns `["weapon", "ammo"]`. A string may be a category id, a dnd5e type value such as `"simpleR"` or `"heavy"`, or a legacy item id such as `"longsword"`. Anything else returns `[]`. Craftworks checks the most specific key: `locationAllowsSpecialty(location, "forge", forgeCategoryKeys(item).at(-1))`. That is true when the Forge specialty is empty or includes that key or one of its parents. `openOptionPicker({ choices, selected, onConfirm })` opens the shared Select Specialty window. `ui.confirm({ title, content, yesLabel, noLabel, danger })` opens the shared yes/no dialog on Foundry DialogV2. It is 400 pixels wide and only as tall as its text. **Yes** and **No** share the footer at equal width. `content` is HTML. `danger: true` uses the danger color on **Yes** and makes **No** the default. Closing the window returns false.

`locationAllowsSpecialty(location, type, specialtyKey)` reports whether a location allows a subject. The signature is unchanged. It returns true when any capability of `type` has no restriction or includes that key. Any, an empty list, or a legacy empty string allows every key. Any or an empty `specialtyKey` is allowed by every capability of that type. A location with no capability of that type returns false. This check does not compare tier. `evaluateRequirements` uses the same specialty match: a named specialty passes when the key is in the capability's array, or when that array is empty. Use `meetsTier` or the requirement's `tier` when the tier matters. A saved specialty is an array, so comparing `capability.specialty` with `===` does not match a stored key.

`locations.activeContext(user)` resolves the place those workflows should use. It looks up the location for the scene `user` is viewing first. Downtime keeps one active session for the world. When Downtime is active and that session has a location id, the result is that saved location (`source: "downtime"`). The explicit id wins over the scene. When the session's location id is blank, the result is that viewed scene's location (`source: "scene"`) and `sessionId` stays the active session. The virtual **On the Road** place (`source: "road"`, `metadata.virtual: true`, no capabilities) is returned only when the session location id is blank and the viewed scene has no associated location. It is not a saved location. When Downtime is inactive, has no active session, or its project state cannot be read, the result is the viewed scene (`source: "scene"`) and `sessionId` is null. Omit `user` to use the current user. A user with no viewed scene falls back to the local canvas scene only when that user is the current user; another user's missing scene does not use this client’s scene. No scene location and no active session returns `source: "none"` and `location: null`. `sessionId` is set for an active session, including when its location id is blank. A session location id that no longer exists returns `source: "downtime"` and `location: null`.

```js
const place = game.modules.get("morelord-core").api.locations.activeContext(user);
```

## Export and import settings

GMs can open **Morelord Core → Export / Import Settings** in Module Settings. Export downloads `morelord-settings.json` with configuration from every enabled Morelord module, including hidden defaults and current-browser preferences. Import replaces matching settings and leaves settings absent from the file unchanged. Missing or disabled modules and unknown keys are skipped; enable a module before importing its settings. Reload Foundry after importing to refresh module views.

Account credentials and access caches, shops, Locations, active journeys, downtime projects, and window positions are excluded. Marketplace's **Enable Locations** setting is included with its other configuration settings. Actor/user references keep their IDs; they are not remapped between worlds. Modules with no configurable settings add no entries. Files are validated before writing; if a write fails, Core attempts to restore the previous values and reports any restoration failures.

## Module API

```js
const core = game.modules.get("morelord-core")?.api;
await core?.refresh("morelord-marketplace");
if (core?.hasFeature("marketplace.gm-approvals", "morelord-marketplace")) {
  // Enable premium feature.
}
```

Cached entitlements remain usable through the server-provided expiration plus a seven-day offline grace period. Existing world data is never deleted when access expires.

## Morelord Tools

Open **Token Controls** on the left scene-controls bar to find the Morelord tool icons below Foundry's native token tools. Selecting a Morelord tool opens it while **Token Controls** and the current token tool remain selected. Tool visibility still follows each module's permissions and access requirements.

Core does not add the account window or the Game Master tray to Token Controls. Other modules register their tools.

`game.modules.get("morelord-core").api.tools` is the same object as `globalThis.MorelordCore.tools`, and it is available from the `init` hook. During `setup`, Core calls `Hooks.callAll("morelord-core.registerTools", tools)`. Listen for that hook during `init`. A module can also call `register` during `setup`, after Core's `init` has published `api.tools`.

```js
Hooks.once("morelord-core.registerTools", tools => {
  tools.register({
    id: "morelord-craftworks",
    title: "Morelord Craftworks",
    icon: "fa-solid fa-hammer",
    visible: () => true,
    onClick: () => {}
  });
});
```

`id` is unique. Registering the same id again replaces that tool. The scene-control key is the camel-case id, so `morelord-craftworks` remains `morelordCraftworks`. `morelordHome` is reserved for the **Morelord Modules** entry.

`title` is the palette label, or an i18n key. `icon` is the Font Awesome class string. `order` is accepted and ignored. Core sorts the visible tools by the localized title, without regard to case, and ignores a leading `Morelord ` when comparing. The button still shows the registered title. Equal titles then use the id. The titles Morelord Craftworks, Morelord Downtime, Morelord Encounters, Morelord Journeys, Manage Marketplace Shops, and Morelord Marketplace therefore appear in that order.

`visible` runs every time the controls are built. Return false to hide that tool from the current user. Hidden tools are omitted from **Token Controls**.

`onClick` is called from the tool's `onChange`. Each registered tool is `button: true`. Core catches a thrown error or a rejected promise and shows `error.message` with `ui.notifications.error`. The click does not change the active scene control.

`unregister(id)` removes a tool. `list()` returns the tools visible to the current user in that alphabetical order, as `{id, title, icon, order}`. The returned `order` is the value the module passed and does not change the palette. `refresh()` rebuilds the scene controls with `{controls: true, reset: true}` after a short debounce, and only once the controls are already rendered. Entitlement updates, `userConnected`, and user changes call `refresh()` so visibility follows the current user.

The first Morelord entry under **Token Controls** is **Morelord Modules**. It uses the king/crown icon (`fa-sharp fa-solid fa-user-crown`) and is a regular action button. Only a GM sees that button. Choosing it opens the **Morelord Modules** window. A player does not see the button, and opening the window for a player does nothing, including a call through `openMorelordModules`. Players still see their permitted tools under **Token Controls**, such as **Morelord Craftworks**, **Morelord Downtime**, and **Morelord Marketplace**. The window says "Each module shows whether it is active, installed but inactive, or not installed in this world." It lists Core, Journeys, Encounters, Character Export, Craftworks, Marketplace, Downtime, and Game Master. Each row has the module icon, its name, the one-line description from that module's manifest, and a status: **Active**, **Installed but inactive**, or **Not installed**. **Documentation** opens `https://morelordgaming.com/docs`. **Not installed** rows also include **Learn more**, which opens that module's tools page in a new tab. The address is `https://morelordgaming.com/tools/<id>`. Game Master has no tools page and no Foundry package listing, so **Learn more** opens `https://github.com/tmoreland72/morelord-game-master`.

The **Support** section has **Get support**, **Morelord Gaming**, and **YouTube**. **Get support** opens the Discord invite published by the website, `https://discord.gg/B5YKQf579E`. **Morelord Gaming** opens `https://morelordgaming.com`. **YouTube** opens `https://www.youtube.com/@MorelordGaming`. Every documentation, website, Discord, and YouTube address adds `utm_source=foundry`, `utm_medium=morelord_tools`, and `utm_campaign` set to the module id, or to `docs`, `support`, `website`, or `youtube`. The Discord invite still resolves with those parameters, so they stay on that link.


## Discord community

Select **Join Discord** under **Discord Community** in Core’s Module Settings to open the [Morelord Gaming Discord server](https://discord.gg/B5YKQf579E) for support, feature requests, and general discussions. The button is available to GMs and players without connecting a Morelord account.

## Troubleshooting diagnostics

GMs can select **Download Troubleshooting File** under Troubleshooting in Core’s settings list to immediately download a JSON support report. **Connect or Manage Account** contains only account and Core configuration controls. It includes Foundry, game-system, active-module, browser, display, and graphics-renderer versions and capabilities. The sanitized world index is included in the filename to keep reports from different worlds distinct, but not in the JSON. The report excludes account credentials, installation and world identifiers, network addresses, users, and campaign content.

Other Morelord modules can reuse the report builder or start the download through the Core API:

Schema 2 adds `moduleDiagnostics`. Craftworks contributes enabled/access-checked Content Packs, material/recipe counts, known compendium availability and source filtering, sync signature status and recent sync/harvest outcomes. Export **before Sync with Compendiums**, and again afterward, to compare the failing state with the repaired catalog. Recent outcomes cover only the exporting client since its last reload; this is not a console history or a retrospective error log.

Modules may expose a synchronous `api.getDiagnostics()` returning a JSON-safe snapshot. This is a trusted provider contract: include only explicitly selected counts, booleans, fixed identifiers/reason codes and timestamps; never return credentials, raw settings, raw sync signatures, document identifiers/content, or exception messages/stacks. Core skips older modules without this optional API and isolates provider failures. The report is collected locally without syncing content or sending telemetry.

```js
const core = game.modules.get("morelord-core")?.api;
const report = core?.getDiagnostics();
core?.exportDiagnostics();
```

## Development testing

Run `npm test` for isolated code tests. The opt-in [in-game regression suite](IN-GAME-TESTING.md) runs inside a loaded Foundry world and records exact environment versions, recipient routing, and a real Core window's render/interaction checks. Run it on both GM and player clients when validating Foundry updates; the guide lists remaining workflow coverage and how modules can reuse the runner.

## Release workflow

Published releases are dispatched from the **Release** workflow, `.github/workflows/release.yml`, on the `main` branch. The workflow runs `release.ps1` under PowerShell on `ubuntu-latest` and passes the repository secrets `FOUNDRY_RELEASE_TOKEN` and `RELEASE_PUBLISH_TOKEN`. One run creates the GitHub Release, publishes the Foundry VTT package, and publishes `https://morelordgaming.com/releases`. It does not run in-Foundry tests.

Dispatch it with an explicit version. Leave `version` empty to use `bump`: `patch` (default), `minor`, or `major`. `publish_only` republishes an existing version to the website and then to Foundry, and does not create a commit, tag, or GitHub Release.

```bash
gh workflow run release.yml -f version=X.Y.Z
```

`release.ps1` requires Git, GitHub CLI (`gh`), a clean `main` branch synchronized with `origin`, and a remote pointing at `tmorelord72/morelord-core`. It updates `module.json`, rebuilds root `CHANGELOG.md` from `release-notes/RELEASE-NOTES-*.md`, packages runtime files plus that changelog at the ZIP root, verifies the ZIP structure and encoding, commits `module.json` and `CHANGELOG.md`, creates and pushes an annotated tag, publishes the GitHub Release, then publishes Foundry and the website. `-DryRun` and `-ValidateOnly` leave an already current `CHANGELOG.md` untouched and do not publish. The Release workflow does not pass `-SkipFoundryPublish` or `-SkipWebsitePublish`.

Foundry manifest URL:

```text
https://raw.githubusercontent.com/tmoreland72/morelord-core/main/module.json
```

## Usage and error reporting

New and existing worlds receive a one-time GM reporting notice in the next Core update. **Share feature usage** and **Share error reports** are both preselected by default, preserving saved opt-outs. Uncheck either before saving to opt out, or change it anytime in **Morelord Core → Core Settings**. No account connection is required. Legacy worlds send no broader reports until the GM saves; existing explicit choices remain intact. Reports use a pseudonymous random world reporting ID and exclude campaign content and credentials. Developer Mode suppresses reporting. See [TELEMETRY.md](TELEMETRY.md) for notice behavior, collected fields, 90-day raw-event retention and counting limitations.
## Standard release workflow

Production Morelord Foundry modules use the same `release.ps1`, invoked by `.github/workflows/release.yml` on `main`. Character Export and Downtime follow these release steps. Project-specific values are stored in `release.config.json`, so improvements to the workflow can be copied between repositories without editing module logic. The workflow supplies `RELEASE_PUBLISH_TOKEN` and `FOUNDRY_RELEASE_TOKEN` from repository secrets.

Before a normal release, create `release-notes/RELEASE-NOTES-x.y.z.md`. The same Markdown file is used for the GitHub Release and parsed into the public Morelord Gaming `/releases` feed. Recognized headings are `Added`, `Features`, `Improvements`, `Changed`, `Fixed`, `Breaking Changes`, and `Security`. Prefix a bullet with `[Premium]` or `[Champion]` when the change is tier-specific; otherwise it is treated as Standard. `release.ps1` rebuilds the root `CHANGELOG.md` from every `release-notes/RELEASE-NOTES-*.md` file, newest version first, and packages that file at the root of the release ZIP. Per-version notes stay out of the archive. Use `#`/`##`/`###` headings with a space after `#`, `- ` bullets, and no `---` horizontal rules so in-Foundry changelog viewers can read `CHANGELOG.md`.

Publish from `main` with the Release workflow. `version` is `x.y.z`. An empty `version` uses `bump`.

```bash
gh workflow run release.yml -f version=x.y.z
```

`release.ps1` reads `RELEASE_PUBLISH_TOKEN` and `FOUNDRY_RELEASE_TOKEN` from the environment. The workflow sets both. A normal invocation validates the repository, updates `module.json`, rebuilds `CHANGELOG.md`, builds and verifies the Foundry ZIP, commits `module.json` and `CHANGELOG.md`, tags the release, pushes it, creates the GitHub Release from the same release-notes file, publishes the Foundry package, and publishes `https://morelordgaming.com/releases`. Draft and prerelease builds intentionally skip the public website feed and Foundry. `-DryRun` and `-ValidateOnly` do not rewrite `CHANGELOG.md` when it is already current.

`-WebsiteOnly` and `-FoundryOnly` republish an existing version. They do not commit, tag, or create a GitHub Release. `publish_only` runs those two steps in that order. Use `-SkipWebsitePublish` or `-SkipFoundryPublish` only for an exceptional local invocation that should omit one destination. The Release workflow does not pass either switch.

## Shared source-book labels

`core.sources.getWorldActorIndex()` returns current world NPC source data with native `Actor.<id>` UUIDs. It does not import documents. `core.sources.isWorldActorSourceAllowed(actor)` checks recorded compendium provenance first, then recognized source-book Actor/Adventure containers through Configure Sources. Unidentified world content remains available. Encounters retains every eligible Actor from the selected sources, including same-name world and server copies and different-CR world copies. Each UUID remains independently selectable; a world Actor never silently replaces a selected server entry.

Use `core.sources.resolveBookLabel({ book, custom, pack })` for source filters and displayed book names. Pass both structured source fields and the containing compendium; a legacy string source belongs in `book`. Core resolves configured/localized book labels, strips page references such as `PHB Pg. 220`, replaces generic pack labels with the owning book, and supplies canonical SRD names. Explicit editions remain distinct. Consumers should display the returned label without title-casing it.

## Shared UI services

`core.sources.resolvePackLabel({ pack })` labels source choices using the book, the publisher's declared compendium folder (such as an individual adventure), and the pack title. It reads manifest `packFolders`, requires no document loading, and leaves the existing `resolveBookLabel` API unchanged. This distinguishes identically named packs within a multi-adventure product, removes title fragments already contained in the book name, and puts compendium types in parentheses.

Core's `ml-card`, `ml-card__body`, and `ml-grid` children constrain their minimum width and wrap long words/identifiers so text cannot widen a card beyond its grid track. Consumers should not add local overflow workarounds for shared cards.

For uniform description cards, use `ml-card` with `data-size="large"` (26rem), a flexible `ml-card__body` preview, optional two-line `ml-card__summary`, and `ml-actions ml-card__footer` for bottom-aligned actions. Add `data-scroll` and `tabindex="0"` to the body to show complete descriptions in a keyboard-accessible scroll region. Without this opt-in, previews remain clipped. The variant is opt-in and does not change existing cards.

Use `ml-grid` with `data-columns="2"` for responsive card collections with Core-owned gaps. Add `data-ml-selectable-card` to an `ml-card` containing one labeled checkbox or radio to make its background and description activate that control. Core's render hooks activate this behavior automatically for `ml-window` applications; custom renderers can call `core.ui.activateCardSelection(application)`. Links, buttons, labels, disclosure summaries, text selections, and disabled checkboxes retain their native behavior. Keyboard selection remains available through the labeled checkbox. Core owns the hover and checked styling.

`core.ui.renderPreservingScroll(application, renderOperation, options)` preserves page positions by default, plus panels marked with `data-ml-scroll-key`. Pass a per-window `positions: new Map()` to remember keyed panels across tabs. `reset: true` clears saved positions and returns the new page to the top. `selector: "*", deferred: true` also preserves nested scroll regions after layout settles. Feature modules should use this service instead of maintaining their own capture/restore algorithms.

`core.ui.renderInBackground(application, options)` refreshes a window that is already open and leaves it where it is in the stack. Foundry v14 `ApplicationRenderOptions` documents `force`, `isFirstRender`, `parts`, `position`, `tab`, and `window`. It does not document `focus`. `ApplicationV2#render({ force: true })` still calls `bringToFront()`, so a settings or location hook that re-renders another open module window puts that window in front of the one the user clicked. `renderInBackground` calls `render({ force: false, focus: false })` and does nothing when the window is not open. Core also wraps `ApplicationV2#render` so a re-render of an already open window ignores `bringToFront` unless the caller passes `focus: true`. Pass `focus: true`, or call `bringToFront()` after render, when the user asked to open that window.

`core.ui.decorateActorSelect(select, resolveUuid)` displays the selected actor's portrait. UUID-valued selects need no resolver; ID-valued controls can pass `id => game.actors.get(id)?.uuid` while retaining their existing stored values.

`npm run check:design-system` checks all six feature repositories, including Character Export and Downtime. It checks available sources even when a module has no stylesheet directory. Chat templates use the shared chat-card contract rather than the full application shell. Live visual and multiplayer verification remains a separate check.

Accent buttons can opt into `data-variant="outline"`: transparent at rest, orange on hover or keyboard focus. Core page layout preserves intentional `ml-card__body[data-scroll]` regions inside large cards.

## Reordering lists and grids

`game.modules.get("morelord-core").api.sortable` reorders cards inside a list or a wrapping grid. It is available from the `ready` hook. It uses Foundry's `foundry.applications.ux.DragDrop` (Foundry 14 and later). Give each card a stable id. The whole card is the drag target, including its text and artwork. Buttons, links, fields, and disclosure summaries inside a card keep their own clicks.

```html
<div class="ml-grid" data-columns="2">
  <article class="ml-card" data-ml-sortable-id="alpha">...</article>
  <article class="ml-card" data-ml-sortable-id="beta">...</article>
</div>
```

```js
const sortable = game.modules.get("morelord-core").api.sortable;
const control = sortable.bind(container, {
  onReorder(newOrderIds) {
    save(newOrderIds);
    render();
    control.refresh();
  }
});
```

`onReorder` receives the full id list, such as `["beta", "alpha"]`, and only when the drop changes the order. A drop on the same place, Escape, or a drop outside the container leaves the order alone and clears the preview. `refresh()` rebinds items when the same container element gets new children. If a render replaces the container element, call `bind` on the new element. `destroy()` removes the drag behavior and the preview.

While the pointer is down, a copy of the whole card follows the pointer with an accent outline and shadow. The original card stays in place, dimmed, with an accent outline. A landing line marks the gap where the card will be inserted. Lists use a horizontal line. A single row or a grid uses a vertical line in that row. The line is removed on drop, when the drag ends, and when the drag is cancelled.

`itemSelector` defaults to `[data-ml-sortable-id]`. `idAttribute` defaults to `data-ml-sortable-id`. Pass `id: element => element.dataset.entryId` when the id lives somewhere else, and pass the matching `itemSelector`. Ids must be unique. `direction` is `"ltr"` or `"rtl"`; otherwise the container's computed direction is used. `canDrag: element => false` refuses that card.

`sortable.reorderIds(ids, draggedId, insertAt)` returns a new id list. `insertAt` is the index among the other ids: `0` moves the id to the front, and its current index leaves the list unchanged. `sortable.insertionIndex(items, draggedId, point, direction)` returns that index from client-pixel boxes `{id, top, left, width, height}` and a point `{x, y}`. `sortable.orderAfterDrop(items, draggedId, point, direction)` combines the two.

## Collapsible sections

Use Core's native disclosure component for sections that can be hidden:

~~~html
<details class="ml-surface ml-collapsible-section" data-ml-section-key="module-id.section-name" open>
  <summary>
    <div class="ml-section-heading"><div><h2>Section title</h2><p>Descriptive subtitle.</p></div></div>
    <i class="fa-solid fa-chevron-right" aria-hidden="true"></i>
  </summary>
  <div class="ml-collapsible-section__body ml-stack">Section controls and content</div>
</details>
~~~

Sections start expanded. Core automatically restores and saves their last state per user and world in the current browser, like window geometry. Use a stable, module-prefixed section key, not a journey or document ID. Collapsing only hides the body; it does not reset controls. Native summary activation supports mouse and keyboard. If browser storage is unavailable, toggling still works but cannot persist. Custom renderers can call MorelordCore.ui.activateCollapsibleSections(application) after inserting content. Journey Steps is the first consumer.

Dynamic sections can use `core.ui.createCollapsibleSection({ key, title, description, content })`, where content is an array of DOM nodes. Append the returned details element, then call `core.ui.activateCollapsibleSections(application)`. Existing controls and their listeners are preserved. Use `dl.ml-quantity-list` with alternating `dt` item names and `dd` quantities for compact, aligned lists inside a shared card.


Character eligibility is centralized in `MorelordCore.ui.participation.listCharacterActors()` and `listCharacterChoices()`: player-owned characters plus character members of the primary party Group, deduplicated. Party members may be Actor documents or stored Actor references. `ownedOnly` further limits the result to characters the current user owns. Modules should use these helpers for character selection and retain their operation-specific permissions.

`listCharacterActors({ includePartyNpcs: true })` also includes NPC members of the primary party, including an NPC-only party. NPCs elsewhere remain excluded. The default remains character-only for existing consumers; `ownedOnly` and `defaultParty` still apply. Encounters uses this option for combat companions.


Core account settings, Ignored Users, and the Location editor use the shared page footer. Save actions remain outside the scrolling content, with native form submission preserved.

Use `<footer class="ml-form-footer ml-page-footer">` for bottom actions. Core keeps buttons on the right at their natural width. Add `ml-footer-status` to a direct status-text child to keep that text on the left; unmarked text retains its existing alignment. Confirmation dialogs retain their equal-width buttons.

Badges support `data-tone="enabled"` (accent text and border) and `data-tone="muted"` (muted text and neutral border). These are opt-in tones; ordinary badges and the existing success, info, warning, danger, and premium tones are unchanged. Encounters uses these tones for source-access badges. Craftworks uses `ml-footer-status` for harvesting progress; Craftworks and Downtime consume Core's footer layout without local overrides. Section headings use `ml-section-heading` directly: the removed Encounters width/stretch override produced identical live layout in both themes at 960px and 560px.


Core keeps checkbox descriptions beside their controls, allowing text to wrap within the adjacent column. This applies to checkbox-first and checkbox-last labels, including narrow settings windows; actor choice cards retain their portrait layout.


Settings rows use `label.ml-setting-row` with a `span` containing the label and optional `small` description, followed by the input or select. Core owns responsive control layout and checkbox alignment. Settings templates must use the full Core hero and page footer; the design-system check enforces both.

The shared release validator supports required runtime files (including root main.js) and preserves numbered LevelDB transaction logs under packs/<pack>/. Stop Foundry before packaging compendium databases; ordinary diagnostic .log files remain rejected.

## Shared Item rarity readers

`scripts/services/item-rarity.js` exports `itemRarities(system)` and `itemRarity(system)`. They accept legacy rarity strings/choice objects and D&D 5e v6 rarity arrays/Sets without modifying data. An explicitly empty v6 collection is mundane. Single-rarity workflows use the lowest listed rarity, matching the v6 Item getter. Compendium consumers must request both `system.rarity` and `system.rarities`.

## Award item chat cards

`MorelordCore.ui.itemCard(options)` is the same function as `game.modules.get("morelord-core").api.ui.itemCard(options)`. It returns an HTML string. The caller posts that string. Foundry enriches `@UUID[uuid]{name}` into a content link, which supplies the item type icon. A missing uuid is escaped text. A missing or mundane rarity omits the rarity line, and the row still renders. Rarity text comes from `itemRarity`: `common`, `uncommon`, `rare`, `veryrare`, `legendary`, and `artifact` become Common, Uncommon, Rare, Very Rare, Legendary, and Artifact.

```js
const html = game.modules.get("morelord-core").api.ui.itemCard({
  title: "Encounter Loot Received",
  icon: "fa-solid fa-sack",
  recipientName: "Ada",
  subtitle: "From the vault",
  items: [{ uuid, name: "Potion of Healing", img, rarity: "rare", quantity: 2, value: "50 gp" }],
  sections: [{ heading: "Potions", items: [] }],
  emptyText: "None.",
  coins: { pp: 5, sp: 3, cp: 5 },
  totalLabel: "Total 50 gp",
  footer: "Morelord Craftworks",
  bodyHTML: "",
  actionsHTML: ""
});
```

`title` is the card heading. `icon` is a Font Awesome class list and defaults to `fa-solid fa-gift`. `recipientName` and `subtitle` are optional. `items` and each `sections[].items` entry use `{ uuid, name, img, rarity, quantity, value }`. `name` is required. `img` defaults to `icons/svg/item-bag.svg`. `quantity` defaults to 1. `value` is the optional right-hand price. `sections` are headed groups such as Coin, Crafting Materials, or Potions, and every row uses the same item markup. `emptyText` is shown for an empty item list, or inside an empty section. `coins` is `{ pp, gp, ep, sp, cp }`. A positive count is listed in that order, and a zero or negative count is left out. The row is omitted when every count is blank. `coinLabel` is the plain-text fallback for that row. `formatCp` is not used here, because it rebuckets a copper total into gp, sp, and cp. `totalLabel` is an optional total line. `footer` is the module label, rendered in uppercase. `bodyHTML` is inserted raw after the header, and `actionsHTML` is inserted raw before the footer. Every other value is escaped.

The root is `.ml-chat-card.ml-award-card`. Parts are `__header`, `__icon`, `__heading`, `__title`, `__recipient`, `__subtitle`, `__section`, `__section-heading`, `__items`, `__item`, `__item-image`, `__item-body`, `__item-name`, `__item-rarity`, `__item-value`, `__item-quantity`, `__empty`, `__coins`, `__total`, and `__footer`.

## Configure Sources

D&D 5e **Configure Sources** (Game Settings menu **Compendium Browser Sources**, label **Configure Sources**) is the primary compendium filter for every Morelord module. The screen lists Actor and Item compendiums. dnd5e stores the choices in the world setting `packSourceConfiguration`. `CompendiumBrowserSettingsConfig.isSourceEnabled(pack)` is the decision, and Core calls that method when dnd5e has loaded it:

- When `packSourceConfiguration[collection]` is set, that boolean is the answer. Unchecking the **System** package writes `false` for every system pack id, so those packs stay out. `true` keeps a pack even when its rules version does not match.
- When the collection has no entry, the pack is allowed only if `metadata.flags.dnd5e.rulesVersion` is empty or equal to the world **Rules Version** (`modern` or `legacy`). A 2014 SRD pack flagged `legacy` is omitted while the world is `modern`, and Core does not substitute another pack.

```javascript
const sources = game.modules.get("morelord-core").api.sources;
const packs = sources.getAllowedPacks({ documentName: "Actor" });
const offered = packs.filter(pack => modulePackIds.has(pack.collection));
const pack = sources.getAllowedPack("dnd5e.actors24");
if (!sources.isSourceAllowed(savedPackId)) return;
if (!sources.isUuidAllowed(uuid)) return;
const stop = sources.onConfigureSourcesChanged(() => refresh());
```

`getAllowedPacks({ documentName })` returns allowed compendiums in `game.packs` order. Omit `documentName` for every document type. `getAllowedPack(collection)` returns that pack, or `null` when it is missing or excluded. `isSourceAllowed` accepts a pack or a collection id. `sources.isPackAllowed` and `sources.filter.isPackEnabled` are the same pack decision. `isUuidAllowed` checks `Compendium.<package>.<pack>.<Document>.<id>`, the legacy form without a document type, and embedded ids. A UUID that is not a compendium document stays allowed. `filterAllowed` keeps entries only when every `uuid`, `pack`, `packId`, or `sourceId` on them is allowed.

These four functions are also exported from `scripts/services/dnd5e-source-filter-service.js`. Craftworks and Marketplace should import `getAllowedPacks` and `isUuidAllowed` from there, or call `api.sources`. A module source picker starts from `getAllowedPacks` and may only remove more packs.

Call `onConfigureSourcesChanged(callback)` or listen for `morelordCoreConfigureSourcesChanged` (`sources.configureSourcesChanged`) when Configure Sources or Rules Version changes. The callback reads the current decision; Core does not cache the allow-list.

Outside dnd5e, Core does not apply this filter. Pack ids are full collection ids.

`sources.filter.isSourceEnabled(label, { itemType })` is a separate book-label narrowing for copied SRD items. It can reject an SRD label whose canonical pack is excluded, and it cannot make an excluded pack allowed. `ItemPickerApp` searches allowed physical Item compendiums and drops a result if Configure Sources changes while it is open. Downtime commissions use that picker.

Locations stay open after Save. Shared field labels align their controls at the top, checkbox labels remain on one line, resource rows have room for multi-line descriptions, and dialog buttons grow to fit their text.

## Delerium Search

`MorelordCore.deleriumSearch` is the same object as `game.modules.get("morelord-core").api.deleriumSearch`. It is available from the `init` hook. The caller owns the session, including where it is stored. Core does not keep a session map.

`available(game)` is true when `drakkenheim-core`, `drakkenheim-monsters`, or `drakkenheim-scgd` is active. A missing delerium item does not hide the search. Awarding still looks up **Delerium Chip**, **Delerium Fragment**, and **Delerium Shard** by exact name in an allowed `drakkenheim-monsters` Item compendium.

```js
const search = game.modules.get("morelord-core").api.deleriumSearch;
if (!search.available()) return;
const session = search.start("outer", { scene: canvas.scene });
session.messageMode = "blind"; // or "public", before the award
search.attempt(session, {
  userId, actorUuid, skillId: "inv", total, naturalD20: MorelordCore.rolls.naturalD20(roll)
});
search.decline(session, { userId, actorUuid });
await search.finalize(session);
await search.rollAndAward(session, recipientUuid);
```

Zones are Outer City (DC 10) and Inner City (DC 15). Arcana (`arc`) is the only skill. `getZones()` and `getSkillOptions()` return copies. A check takes one hour and covers a quarter mile. Pass the d20 face from `rolls.naturalD20`. A total at least 5 above the DC earns two successes. A natural 20 uses its check total, with no automatic success or bonus success. Any other pass is one. A failure adds one failure. A decline adds none.

`finalize(session)` awards nothing for fewer than three successes. Three successes award a Delerium Chip (`3d6`). Four add a Delerium Fragment (`1d6`). Five or more also add a Delerium Shard (`1`). The order is Chip, then Fragment, then Shard. Two or more failures set `randomEncounter` and still keep any rewards. Each item has to be in an allowed Monsters of Drakkenheim Item pack. Configure Sources can exclude a pack. The first allowed exact, case-insensitive name match is stored with its uuid, name, image, formula, and rarity.

`rollAndAward(session, recipientUuid)` accepts a character or a group. It resolves every source before it writes inventory. A stored uuid that is missing or excluded by Configure Sources is looked up by name again. Each quantity is rolled once, posted as `Delerium Search — <name>`, and kept on the reward. A later failure resumes the same recipient and does not reroll a quantity that was already stored. The items are copied onto the recipient, then one **Delerium Found** chat card is posted for that recipient. `messageMode` of `blind` or `public` is passed to each quantity roll and to that card.

`openResults(session, { award, defaultRecipientUuid })` opens **Delerium Search Results**. `award(recipientUuid)` is required. Omitting it throws `Delerium search results require an award function.` The caller routes the award to the authority GM and returns the updated session. The window is documented in the Core GM product guide in [Morelord Gaming](https://drive.google.com/drive/folders/1JKMCzl8f7MyNhgtuIMzCz1Y2o4_w9cC0).

## Currency

`MorelordCore.currency` is the same object as `game.modules.get("morelord-core").api.currency`. It is available from the `init` hook. Rates come from `CONFIG.DND5E.currencies`. Each `conversion` is how many of that coin equal 1 gp, and the copper value of one coin is `cp.conversion / conversion`. When a rate is missing, Core uses the SRD 5.2 exchange: 1 pp = 10 gp, 1 ep = 1/2 gp, 1 sp = 1/10 gp, and 1 cp = 1/100 gp.

`copperRate(denomination)` returns that copper value. `currencyToCp(currency)` and `totalCp(currency)` sum a purse to copper. A missing, fractional, or negative count contributes nothing. `cpToCurrency(cp)` and `currencyFromCp(cp)` split copper into `{pp, gp, ep, sp, cp}`, largest denomination first. A negative or non-numeric total is an empty purse.

`gpAmount(source)` is that total in gold pieces, including fractional coins, so 5 sp is 0.5. Pass an actor or a purse. `getCurrency(actor)` reads `actor.system.currency`. `getCurrencyCopper(actor)` is that purse in copper. `formatCp(cp)` returns a price such as `12 gp, 5 sp`, or `0 cp` when the amount is empty. Prices are written in gp, sp, and cp. `getCurrencyDisplay(actor)` formats the actor's purse the same way. `canAfford(actor, priceCp)` compares the purse with a copper price.

`setCurrency(actor, cp)`, `addCurrency(actor, cpToAdd)`, and `deductCurrency(actor, cpToDeduct)` write `system.currency.pp`, `gp`, `ep`, `sp`, and `cp`, and normalize the whole purse. `deductCurrency` throws `Insufficient funds.` and does not write when the purse is short. `adjustCurrencyCopper(actor, deltaCopper)` adds or removes copper and throws `<name> does not have enough currency.` when the result would be negative. A non-numeric amount throws `The currency amount is not a number.` An actor without `update` throws `A currency Actor is required.` `applyGpDelta(currency, deltaGp)` returns the next purse and does not update an actor. A positive delta pays and a negative delta spends. It throws `The gold amount is not a number.` or `Not enough money. This costs <need> gp and the character has <have> gp.` `addCoins(actor, coins)` adds a partial `{pp, gp, ep, sp, cp}` to the actor's existing purse, writes `system.currency`, and returns that purse without re-splitting the coins. Missing and non-finite counts are 0, every count is truncated to an integer, and unknown keys are ignored. A negative count spends that denomination. It throws `<name> does not have enough <denom>.` and does not write when any denomination would become negative.

```js
const currency = game.modules.get("morelord-core").api.currency;
currency.formatCp(1250); // "12 gp, 5 sp"
currency.gpAmount(actor);
await currency.deductCurrency(actor, 250);
await currency.addCurrency(actor, currency.copperRate("gp"));
await currency.addCoins(actor, { gp: 2, sp: -5 });
```

## Inventory

`MorelordCore.inventory` is the same object as `game.modules.get("morelord-core").api.inventory`. It is available from the `init` hook.

`addItems(actor, items)` grants a list of item data or item documents. Compatible consumables and loot combine quantity, including a second grant of the same pile. Equipment, weapons, and tools combine only when `system.quantity` is a positive whole number. Containers stay separate, and so does anything carried in a container (`system.container`). A different name or compendium source stays separate. dnd5e 6 stores a new loot or consumable item as identified when the grant omits `system.identified`, and stores equippable attunement as blank with `system.attuned` false. A later grant that also omits those fields stacks with that item. An explicit unidentified item, a required or attuned item, and a different charge count stay separate. Charges compare `system.uses` `max`, `spent`, and `value`. A spent count of 0 and a blank max match an item with no charges. An invalid quantity or a blank stackable name throws before the actor is written. If creating the new documents throws, quantity changes from that call are restored. The call returns `{ created, updated }`. `updated` entries are `{ id, uuid, quantity, previousQuantity }`.

```js
const inventory = game.modules.get("morelord-core").api.inventory;
await inventory.addItems(actor, [
  { name: "Potion of Healing", type: "consumable", system: { quantity: 2, identified: true, uses: { max: 1, spent: 0 } } }
]);
```

## Shared roll requests and compendiums

`MorelordCore.rolls` is the same object as `game.modules.get("morelord-core").api.rolls`. `formatModifier(n)` returns a signed modifier such as `+5`, `-1`, or `+0`. A non-finite value is `+0`. `skillChoiceLabel(actor, skillKey)` returns the localized dnd5e skill name and that actor's computed skill total, such as `Religion (+5)`. The name comes from `CONFIG.DND5E.skills[skillKey].label` through `game.i18n.localize`, or the skill key when that label is missing. The total is `system.skills[skillKey].total`, then `mod` when `total` is absent.

Core 0.3.11 provides shared chat roll controls, immediate Completed feedback, GM fallback, grouped request cards, and dice-animation outcome scheduling for Game Master, Craftworks, and Journeys. Module-owned private outcomes remain in GM-only messages. The contextual socket service exposes runSerialized for local commits coordinated with remote requests.

The compendiums API exposes organize(entries, folderPath, {migration}) and labels(entries). Entries use collection and optional label. Organization preserves pack identifiers and configuration and migrates each pack once, respecting later manual moves. Display labels apply on connected clients; existing world-pack disk labels are not rewritten. Core components include the hotbar-sized macro image button used by Game Master.

Core 0.3.12 fixes the 0.3.11 public socket export: socket.runSerialized(key, callback) is available to the shared afterDiceAnimation helper. This restores result display for saved rolls in Game Master, Craftworks and Journeys.

## Grouped chat roll requests

Shared chat roll requests accept a `groupKey` to keep one persistent public party card, with independent character DCs, choices, DIS/Roll/ADV controls, completion, and GM fallback. Use a fresh group key for a new batch; retain it for resends. Existing single-character cards remain supported. Keep private outcomes in domain-owned GM-only messages, not request flags or socket acknowledgments.

The card root is `section.ml-chat-card.ml-stack.ml-core-roll-request`. Its header is the shared award-card header: icon circle, title, and the recipient when the card is for one character. A single row, or several rows that all use the same `actorUuid`, puts that character's name in the header and does not repeat it on the row. A party card with more than one character leaves the header recipient empty and keeps each name on its row. A DC shared by every row is the header subtitle. Each row remains `[data-ml-roll-entry]`, with the same `data-ml-roll-choice`, `data-ml-core-roll`, and `data-ml-roll-decline` attributes. Those buttons use `ml-button` and share one height. `rollControls` still returns the DIS / Roll / ADV row, or one full-width button when `modes` is false.

`register(type, handler, options)` accepts a function, and that path is unchanged. The function is `resolve(data, { actor, mode, choice, senderUserId, message })`. The click sends `{ messageId, entryKey, mode, choice }`. `options.serialize` still defaults to `"morelord-core.roll-requests"` and still runs resolution on the GM's serialized queue.

`handler` may instead be `{ prepare, resolve }`. `prepare(entry, choice, { mode, message })` runs on the client that clicked, before anything is sent, so that client's dnd5e roll dialog and Dice So Nice dice happen there. Return serializable `rollData`. The click then sends `{ messageId, entryKey, mode, choice, rollData }`, and the GM calls `resolve(data, { actor, mode, choice, senderUserId, message, rollData })` on the same queue. Throw, or return `null` or `undefined`, to cancel: nothing is sent and the row stays open. `resolve` is required on the object. Craftworks, Downtime, and Journeys pass a function and do not use `prepare`.

`create` accepts optional `speaker`, `whisper`, and `flags`, passed through to `ChatMessage.create` when the card is first posted. Omitted, the message is still public, with `whisper: []` and only `flags.morelord-core.rollRequest`. `flags` is deep-copied and merged. `flags.morelord-core.rollRequest` is always the card Core stored, so a caller cannot replace it. Other flag keys, including other keys under `morelord-core`, are kept.

`chatRequests.updateEntry(message, entryKey, patch)` is for an eligible GM. `patch` may set `title`, `actionLabel`, `modes`, `choices`, `dc`, `data`, and `completed`. `data` is shallow-merged onto the entry's data. The card is rendered again. A card without `entries` is that one entry, and `entryKey` is ignored. A grouped card updates `entries[entryKey]` and throws if that key is missing.

`completeChatRoll(message, entryKey)` still marks that entry completed and does not change its title or button. `completeChatRoll(message, entryKey, { reopen: true, title, actionLabel })` sets `completed` to false, applies an optional title and button label, and renders the card again so the row can be used for another step.

`create` still posts with `{ messageMode: "public" }` unless the caller opts in. That public mode is what clears a whisper list. `preserveMessageMode: true` posts the caller's `whisper`, `blind`, and `messageMode` instead. Omit `messageMode` on that call to leave the whisper list as given. A character added to an existing group card does not change that card's visibility. Callers that do not pass `preserveMessageMode: true` are unchanged, including a caller that passes `whisper` or `messageMode` without the flag.

`holdCompletion: true` on `create` stores that flag on the new entry. The row does not show **Completed** when it is clicked, and a successful `resolve` does not mark the entry completed. Return `{ complete: true }` from `resolve`, or call `completeChatRoll`, when the last step is done. `{ complete: false }` holds only when the entry opted in. `completeChatRoll` and `completeChatRoll(message, entryKey, { reopen: true })` are unchanged.

Clicking a character's roll immediately removes that row's controls and shows centered **Completed** text; other rows remain usable. A held step is the exception: the button stays, and a second click while that step is in flight does not resolve again. A `prepare` cancel happens before that, so the row stays open. Shared `submitChatRoll(message, key, row, submit)` and `isRollSubmitted(message, key)` preserve this local state during rerenders and restore controls when the GM rejects or cancels the roll. `submitChatRoll` accepts an optional fifth argument, `{ holdCompletion: true }`. Permissions, offline-player GM fallback, and duplicate protection are unchanged.

`waitForDiceAnimation(message)` delays derived outcomes, not request-card completion. Consumers can schedule `afterDiceAnimation(messages, callback, serializeKey)` without awaiting it inside a socket handler; only its final callback joins `MorelordCore.socket.runSerialized(key, callback)`, sharing the existing mutation queue. Handle its rejected promise, reread current domain state before committing, and retain saved dice for recovery. Animation waits must never hold the roll queue. Craftworks, Journeys, and Game Master use this path; rolls without animations show outcomes immediately after the commit.

Core window, footer, and select-option surfaces follow Foundry’s color scheme and palette so light-theme text remains readable.

Per-version release history lives in `release-notes/RELEASE-NOTES-<version>.md`, which is excluded from release packages. `release.ps1` rebuilds root `CHANGELOG.md` from those files and packages it at the ZIP root for in-Foundry changelog viewers. Foundry's manifest `changelog` URL still points at the GitHub Releases page. Use the module-local `/tmp/` directory for working files; it is ignored by Git and excluded from release packages.

Core 0.4.2 exposes `ui.participation.canUseActorInventory(actor, user = game.user, { actors = game.actors } = {})`: GMs and owners qualify directly; a Group also qualifies when the user owns or is assigned one of its character members. Callers must still validate operation-specific permissions and route restricted writes through a connected GM. `ui.openItemPreview(item)` opens a read-only sheet; restricted sources are copied into an unsaved Observer document without changing the source or its ownership.

The shared quantity-controls partial accepts optional `cartType`, `clearAction`, `classes`, `quantityClass`, and `disabledReason` values. `clearAction` adds an accessible remove button with `data-delta="0"`; existing plus/minus consumers keep their behavior. `disabledReason` disables those controls and explains why: the first line is a bold tooltip title and each later line is a short line. Omit it and the markup is unchanged. The shared `ml-button` partial takes the same optional `disabledReason`. `ui.setDisabled(element, reason)` disables any element the same way. `null`, `""`, or a blank reason enables it and removes the tooltip and `aria-disabled`. Repeating a call leaves the element as it already is. Documentation uses `ui.documentation.open(moduleId, section)` to open the supported module page on Morelord Gaming in a new browser tab. `section` is an optional heading slug, such as `locations`, and is appended as a hash. Anything other than a slug is ignored. Modules without a dedicated page open the documentation index. Ignored-only characters are excluded from shared character choices, including explicit saved selections; eligible offline owners remain supported.
## Sidebar multiselect

GM-only **Select multiple** controls support Scenes, Actors, Items, Journals, Rollable Tables, Cards, Macros, Playlists, and Compendium Packs, including pop-out directories. Checkboxes are the leftmost control on each row, including to the left of thumbnails and at the left of playlist headers, and use Foundry's flat checkbox. On a compendium pack card the checkbox sits over the upper left so the banner, title, and footer stay in place. Compact directory portraits stay beside the checkbox instead of underneath it. Clicks on checkboxes do not activate the underlying directory entry or open the pack. Shift-click selects the visible range from the previous checkbox. Select individual entries or **Select visible**, then use **Move selected (N)** to place them in a folder or **Root (no folder)**, or review the named list before confirming **Delete selected (N)**. On Compendium Packs, **Lock selected (N)** and **Unlock selected (N)** change the pack lock, and **Delete selected (N)** includes only world compendiums. **Clear selection** and **Done selecting** clear hidden selections too. Move changes only the selected entries' folder. Folders themselves remain; document and world-compendium deletion is permanent and uses Foundry's native API. No linked account or premium access is required. See the Core GM product guide in [Morelord Gaming](https://drive.google.com/drive/folders/1JKMCzl8f7MyNhgtuIMzCz1Y2o4_w9cC0) for every control and scope.

## Shared mass combat services (working tree)

`createMassCombat(moduleId, {selectedTokens} = {})` from `scripts/services/mass-combat.mjs` returns `{massCombat, resolveMassCombat}`. Actions are `attackers`, `resolve`, `apply`, `reconcile`, and `reset`; the caller module ID owns existing user/chat `massCombat` flags. Game Master preserves its original namespace and Encounters uses its own. Runtime group attacks require D&D5e 6.0.3+ and an eligible GM; other Core functionality remains system-neutral. `resolveMassCombat(faces, bonus, targets)` is the pure ordered-hit resolver; targets contain `hp`, `temp`, `ac`, `normal`, and `critical` damage. `edgePositions` and `overlaps` from `scripts/services/combat-placement.mjs` share the Smithy square-grid perimeter algorithm; occupied and scene rectangles use pixels, footprints use grid units, and the default inset is one square. The algorithm throws when no safe space remains. Encounters owns saved-roster scheduling; Smithy-specific rosters and cease-fire behavior stay in Game Master. Install these consumer changes together with this Core build; they are pending release. Dev1 verification of the Encounters consumer passed; Game Master’s native activity-switching dialog has also been verified in Dev1.

The optional `selectedTokens(role)` provider returns scene TokenDocuments for `attackers` or `targets`. Encounters supplies its NPC-type dropdown groups; callers that omit it retain map-selection behavior, including existing Game Master macros. Grouping combat turns remains Encounters-owned.

`ui.createChoiceGroup({name,label,value,choices})` creates Core's compact native radio-choice fieldset. Each choice accepts `value`, `label`, `icon`, optional `description` tooltip, and `disabled`. Core owns its responsive four/two-column layout; Encounters uses it for encounter types. `createMassCombat` also accepts `presentForm(config)`, returning a promise for `{action,data}` or null; Encounters embeds Core's existing attack form markup while Game Master retains native dialogs.

Shared mass-combat chat cards summarize targets hit, total hits, kills (zero HP), and total damage including temporary HP, with detailed target rows retained in the message flags. `createMassCombat(...).massCombat("reset")` cancels a pending preview while retaining applied damage and clears the current GM’s attack state. Encounters invokes reset when native combat ends. Existing Game Master macros consume the same summary renderer.

Mass-combat batches include their native `combatId`. The `reconcile` action clears missing, resolved, or previous-combat previews without applying damage; normal actions also reconcile before continuing. Pending review displays the result inline, and **Close Review** retains a valid result.

Mass Combat activity selection is shared through `scripts/services/mass-combat-profiles.mjs`: `massCombatActivities(actor)` extracts native attack/save activities and averages, and `massCombatProfileFields(profile)` renders Core setting rows. `presentForm` receives an optional `onChange(event, root)` callback to update activity-specific fields without replacing a window. Saving activities use native `rollSavingThrow` for each affected token/use with no individual chat messages; typed damage components, save scaling, defenses, temporary HP and serialized application are retained. Encounters owns generic NPC turn consolidation before native `startCombat`; Core does not change combat turn behavior.

Combined attack activities: Mass Combat uses Core’s shared activity profiles. An item’s on-hit save stays with its attack, including saves that deal no damage. The result summarizes native on-hit saving throws alongside weapon damage. A directly named/linked repeated-weapon Multiattack supplies the initial attack count; check **Attacks per troop** for optional attacks or mixed-weapon routines. First-hit-only saves are limited per target within one batch; resolve the full group sequence together. Non-damage effects remain GM-controlled.

Shared numeric controls: `ui.numberControl({name,label,value,min,max,help})` returns a Core settings row using the existing `ml-stepper`, editable integer input, and labeled decrement/increment buttons. After inserting it, call `ui.activateNumberControls(root)` once per new DOM subtree. Changes bubble normally; bounds and disabled-input reasons use `ui.setDisabled`. Encounters consumes this component for all four wave fields. Selectable cards now accept one labeled radio as well as a checkbox, preserving native single-selection and keyboard semantics. Core stacks stretch within Foundry forms; action bars remain horizontal with natural button widths.

Shared Mass Combat resolves attacks in scene-token order across living targets, one attack per target before cycling. Misses advance the cycle, dead targets are skipped, and killing-blow excess is lost. Attached on-hit saves use the same target; limited-target save activities cycle through living targets between uses. Every-target save coverage still affects all selected living targets per use. Encounters and Game Master consume this resolver.

Paused cards: use `ml-card` with `data-state="paused"` for a paused workflow that must remain selectable. Core supplies a dashed border, sunken surface, and muted quantity text. Include a visible Paused status badge; do not disable the card selector needed to resume it. Encounters consumes this variant for individual and all-wave pause controls.

Core checkbox controls can opt into immediate Enabled/Disabled text with `<label class="ml-check" data-ml-check-state><span data-ml-check-label></span><input type="checkbox"></label>`. Core initializes and refreshes the label on window render and checkbox changes. This updates the unsaved selection only; it does not persist settings.


## Shared component consolidation (0.9.7)

`ui.openOptionPicker({ choices, selected, onConfirm, single, title, emptyTitle, emptyDetail })` keeps the existing multiple-selection specialty behavior by default. With `single: true`, choosing an option awaits `onConfirm(choice)` with the full choice record and closes only after success. A rejected callback leaves the picker open. Downtime uses this mode for Select Training; category/search UI and responsive styling are Core-owned.

`ui.numberControl` additionally accepts `step` (default 1). `ui.activateNumberControls(root, {inputSelector, onChange})` initializes each new `.ml-stepper` once, reads the input's `min`, `max`, and `step`, and explains disabled bounds. An empty `max` means no upper bound. Existing callers retain their defaults. Craftworks generators and Downtime sourcing consume the shared control; sourcing uses 250-gp increments.

`inventory.addItems(actor, items, {stackIdentity})` optionally accepts a synchronous `(item, sourceUuid) => identity` function. It replaces only the source part of the stacking key; item type, name, identification, charges, attunement, and container separation remain enforced. Craftworks supplies its material identity; Core does not depend on Craftworks. Omit the option to retain normal source-based matching.

All feature modules use Core confirmations. Craftworks' existing socket message interface now delegates to a Core contextual channel, preserving explicit session-GM targeting. The design-system boundary check covers Game Master and shared training/stepper/help controls, excluding temporary working copies.

The shared quantity-controls partial accepts optional `variant` and `size` values, forwarded to Core icon buttons. Marketplace Buy/Sell carts use `variant="ghost"` and `size="compact"` for flat icon-only controls; omitted values preserve existing consumers.

Core icon buttons may use `data-variant="flat"` for a transparent, borderless button with `--ml-color-flat-icon` (white) at rest and `--ml-color-accent` on enabled hover or keyboard focus. Existing ghost buttons retain their accent color at rest. Marketplace opts into flat buttons for Buy/Sell rows and carts.

Shared stepper sizing: add `data-size="compact"` to `.ml-stepper` for a 10rem control capped at its container width. Existing steppers retain their default fill behavior. Confirm **Yes** actions use the primary accent color, including `danger: true`; that option still makes **No** the default action.

### Compact section labels

Use `<strong class="ml-section-label">Section title</strong>` for dense panels that use body-size labels instead of full section headers. Core owns the typography; do not override it in a consumer.


## Integration Health (version 0.10.0)

Open **Game Settings → Morelord Core → Integration Health → Inspect Integrations** as a GM. The menu is GM-only. Opening runs a read-only inspection of active public Morelord modules: required and optional module dependencies and supported versions, published runtime APIs, Core’s shared API/socket availability, packs excluded by D&D5e Configure Sources, and stored UUID or recognized document-ID references in world settings. Account credentials and token/cache/telemetry settings are excluded. Only active modules in the Morelord Tools catalog are included; unrelated modules are inspected only as declared dependencies or referenced content. It does not scan all world documents or all compendium content.

Findings are grouped by module. **error** indicates a required integration or enabled trigger is unavailable; **warning** indicates a missing association, manual review, or an inspection that could not establish a result; **info** includes successful checks, optional integrations, source restrictions, disabled triggers, and retained history. A source-disabled document is not loaded or labeled broken. Each finding explains what is affected and a repair or review action. Scanning never changes module activation, Configure Sources, settings, permissions, or documents. A separately reviewed and confirmed Fix It action changes only its owning record.

| Field or action | Values and effect |
| --- | --- |
| **Show** | **Needs attention** (default) or **All findings**, which includes informational findings. |
| **Open Document** | When a finding has an affected document, opens its native sheet read-only. It respects Configure Sources and cannot open missing documents. |
| **Scan Again** | Repeats the inspection; disabled with an explanation while scanning. Source changes refresh an open report. |
| **Export Report** | Downloads `inspection-report.json` locally. Disabled while scanning. Reports may include private document names, settings paths, and UUIDs; no credentials or account tokens are included. Nothing is uploaded automatically. |
| **Documentation** | Opens this website guide in a new browser tab. |
| **Close** | Closes the report and cancels an active scan. |

Long or unreadable records produce explicit incomplete-inspection findings. A clean result covers only the checks actually performed; it does not certify every integration, campaign document, asset, or external service.

### Integration health and shared report APIs

```js
const report = await MorelordCore.health.scan(); // GM only: {findings, summary}
await MorelordCore.health.open();
await MorelordCore.ui.openChatMessage(game.messages.get(messageId));
```

`openChatMessage` reopens and focuses the existing native card at a readable on-screen size. Subsequent focus follows Foundry's window ordering and Game Master's existing popup handling; Core does not force the card above unrelated elevated windows. It respects message visibility, creates no request or result, and changes no document data.

`MorelordCore.ui.openFindingsReport({id, title, description, scan, documentation})` supplies the same shared report UI to independent consumers. `scan({signal, onProgress})` returns `{findings, summary}`; each finding has `group`, `severity` (`error`, `warning`, or `info`), `title`, `detail`, `remedy`, and optional `ownerUuid`. Only GMs may open reports. `signal` cancels work and `onProgress(text)` updates the status line. This UI helper does not register a consumer as a Morelord product.

Dense panels can use Core’s compact label component, `<strong class="ml-section-label">Section title</strong>`, to match body-size section labels without local typography overrides.

### Review and fix missing references (version 0.10.0)

The scan remains read-only. **Show** defaults to **Needs attention**; **All findings** includes disabled triggers, retained project outcomes, optional integrations, and intentional source exclusions. Harmless shop exclusions and legacy trigger snapshots are suppressed. Findings name affected records and combine duplicate UUID/ID references. **Technical details** expands the original setting paths and identifiers.

| Field or action | Values, default, and effect |
| --- | --- |
| **Open Shop** | Selects the affected shop in Marketplace Shop Manager; requires its normal premium access. |
| **Open Project** | Opens the affected Downtime project for manual review. |
| **Open Trigger** | Opens Game Master's Triggers tab and scrolls to the named card. |
| **Open Roll Requests** | Opens Game Master's Roll Requests tab for a remembered Death Save selection. |
| **Fix It** | Appears only for supported references verified missing; opens **Review Fix** without saving. |
| **Action** | Defaults to the first applicable choice: **Remove missing token association**, **Clear missing character selection**, or **Disable global trigger**. Character selections may offer **Choose another character**. Triggers also offer **Replace RollTable** and **Delete global trigger definition**; disabled triggers offer replacement or deletion. |
| **Replacement** | Shown only for replacement actions. Defaults to **Choose a replacement**; selection is required. Characters come from Player Settings; tables are current world RollTables. |
| **What will change** | Explains the chosen action, data retained, and cross-world effects. |
| **Continue** | Opens **Confirm Fix**, naming the exact record and replacement. Disabled until required selections are made and while applying. |
| **Confirm Fix** | Applies only the reviewed change and rescans. The confirmation defaults to **Cancel**. |
| **Cancel** | In review or confirmation, makes no changes. |

Shop cleanup preserves the profile, stock, inventory settings, Actor, and other links. Remembered-character cleanup preserves other selections, sent requests, results, and roll settings. Global trigger changes save to the shared catalog and world mirror, survive reloads, and affect other worlds using that definition. Deleting a trigger removes its definition only; tables, Actors, counters, and chat results are retained. Projects and recorded outcomes always require manual review, with no automatic project deletion.

Repairs are GM-only, serialized, and executed on the confirming GM's client with explicit acknowledgement. Records and asset availability are rechecked before writing. Changed records, restored assets, disabled sources, and uncheckable references prevent repair; resolve access/loading errors and use **Scan Again**. No bulk cleanup is provided. The separate personal Compendium inspector remains read-only.

For example, remove the broken association in **Shop “Village Supplies”: missing token association** after reviewing its preservation warning. For an unavailable recorded project alternative, use **Open Project** to inspect it rather than deleting the project.

#### Shared repair APIs

Providers expose `api.integrationHealth.describeReference({settingKey,data,path,uuid})` with optional `recordLabel`, `dedupeKey`, `lookupUuid`, `severity`, `ignore`, `openAction`, and a narrowly scoped `repair` target. `prepareRepair(target)` supplies the record label, missing `referenceUuid`, exact `expected` snapshot, choices, optional replacements, and preservation warning. `applyRepair(payload)` revalidates and saves through the owning module; `open(target)` opens native UI. Core provides `health.prepare(reference)`, `health.apply(payload)`, `health.openFinding(reference)`, and `health.requireMissing(uuid)`. Scanning never invokes repair methods.

`ui.openFindingsReport` optionally accepts `defaultFilter`, `prepareRepair`, and `openFinding`. Findings may include `technicalDetails`, `repair: {moduleId,target}`, and `openAction: {moduleId,label,target}`. Independent consumers without those callbacks remain read-only and default to all findings.

Confirmation text scrolls when the window has limited height; **Confirm Fix** and **Cancel** remain fully visible in the fixed footer. This is shared Core confirmation behavior.

Item previews use a separate read-only sheet window, including for GMs reviewing unlocked compendiums. The normal source sheet retains its editing permissions.


<div id="party-overview"></div>

## Party Overview

Available in version 0.10.0. Open **Token Controls → Morelord Party Activity**. The window is titled **Party Overview**. Players see their permitted characters; GMs see participating characters. Opening the overview requires no account or premium access. Actions retain the owning module's normal requirements.

| Field or action | Values, default, and effect |
| --- | --- |
| **Character** | **All permitted characters** by default, or one character. Narrows activities, supplies, and history. |
| **Module** | **All modules** by default, or an active module with an overview provider. |
| **Activities** | Current crafts, Downtime projects, the active Journey, pending Marketplace requests, and pending Game Master roll requests. Open buttons use the original workflow. |
| **Supplies** | Marketplace manual wishes and Craftworks shortages for marked recipes and active crafts. Craft plans allocate shared inventory once across the selected characters. Required, On hand, Set aside, and Still needed are estimates; this view neither reserves nor spends items. Wishes remain separate from crafting requirements. |
| **Recent Activity** | Newest-first craft completions, recipe discoveries, completed Downtime projects, travel milestones from the active Journey, Situation rewards, and visible Marketplace transaction cards. Old cards without structured metadata are not retroactively parsed. |
| **Refresh** | Reads current records again. The open window also refreshes after relevant inventory, settings, chat, and Configure Sources changes. |
| **Documentation** | Opens this website guide in a new browser tab. |
| **Close** | Closes the overview without changing campaign records. |


Activities and Supplies use compact tables with **Activity** or **Item**, **Details**, **Module**, and **Action** columns. Recent Activity also includes **When**. Column headings never wrap. Long data values stay on one line with ellipses; hover to read their full values. The arrow button in **Action** opens the related record; its tooltip names the destination. Wide tables scroll horizontally inside their own region on narrow windows, while the bottom actions remain outside the scrolling content.

Under **Game Settings → Configure Settings → Morelord Core**, the GM can set **Activity History Days** (1–3,650; default **90**) and **Activity History Entry Limit** (1–2,000; default **250**). Both are world settings. Both limits apply to the displayed history; original records are preserved.

Core creates no additional persistent event log. History reads existing Actor flags, projects, and visible chat messages. Deleting an original record removes its overview entry. Existing module record-management and chat-retention policies still apply. Research stores one discovery timestamp per learned recipe, rather than logging every click. Completed Marketplace cards add a short summary to the existing chat message. Disabling transaction cards means immediate purchases and sales have no history entry here.

For example, select one character to review their unfinished work, or leave **All permitted characters** selected to plan shared crafting supplies.

### Party Overview API

`MorelordCore.party.open()` opens the shared window. `await MorelordCore.party.overview({actorUuid, moduleId})` returns permitted `actors`, `activities`, `supplies`, `history`, and `notices`. Omit either filter to include all permitted records. Core never writes returned records.

An active module may expose `api.partyOverview({actors, user})`, returning optional `activities`, `supplies`, and `history` arrays. Rows have `name`, `detail`, `openLabel`, and an `open()` callback that revalidates permissions and uses the owning module. History also needs a stable `id` and a millisecond Unix `at` timestamp. Providers must return only permitted records for the supplied characters and current user. Core adds module labels, isolates provider failures, deduplicates history by module/id, and applies the configured limits. Providers create no second log.

`MorelordCore.ui.participation.listGroupCharacterActors(group, {actors = game.actors} = {})` returns deduplicated character members of a specific Party/Group, including stored Actor references. It excludes NPCs and characters whose only participants are ignored. Situation Party XP uses this shared helper; the selection does not require player ownership.

The shared `ui.numberControl` also accepts `layout: 'stacked'` for a labeled numeric field with stacked up/down arrows. The default remains `'inline'`. Both layouts use `ui.activateNumberControls`, integer bounds, keyboard editing, and shared disabled reasons. Game Master Situations uses six stacked controls in one reward row.

`ui.openOptionPicker` accepts `optionLabel` (default `'training option'`) and `emptySelection` (default `'Any'`). These set search/count labels and the empty-selection message without changing selection behavior. Game Master document selectors use `'option'` and `'None selected.'`; document type labels are supplied as categories. Existing training consumers keep their labels and defaults.

`ui.createDocumentDropZone({label, documentName, onDrop})` returns Core’s shared document-reference drop target. It accepts Foundry document drag data, validates the expected document type and Configure Sources before resolving, then awaits `onDrop(document, data)` with the original drag data. Pass a single type or an array of accepted types as `documentName`. Invalid or unavailable drops show an error without invoking the callback. The caller owns reference storage, single versus multiple assignment, and duplicate handling. Game Master uses it for Scenes, Journal Entries and Macros; drops prepare references and never execute them.

### Shared document references, reward browsing, and detached browsers

`ui.createDocumentReferenceButton({name,thumbnail,icon,iconClass,layout,onClick,onRemove,removeLabel})` returns a shared reference component. `layout` defaults to `'compact'`; `'dropzone'` fills a drop-card footprint and includes the top-right remove ×. `thumbnail` is the background image; `icon` is a document image and `iconClass` supplies a basic icon when no image is supplied. Right-click **Remove** and the Context Menu key/Shift+F10 menu invoke `onRemove`; clicking the document invokes `onClick`. The caller owns draft updates and persistence. `ui.createDocumentDropZone` also accepts a `content` node so an assigned Scene card remains a replacement drop target.

`ui.openItemCatalogPicker({selected: [], onConfirm, sourceElement})` opens Core's shared Marketplace-style reward browser. It includes physical world Items and indexes from `sources.getAllowedPacks({documentName:'Item'})`, applying source checks during indexing, selection and award. No purchasing service is called. `selected` contains Item UUIDs; **Confirm Rewards** calls `onConfirm(uuids)`. `sourceElement` keeps the picker in the originating detached browser. The shared catalog template is `modules/morelord-core/templates/components/item-catalog.hbs`; Marketplace uses its existing Buy data and actions, while reward mode uses Add Reward and Confirm Rewards. Shared presentation lives in `styles/morelord-item-catalog.css`; existing Marketplace class names preserve current consumers.

`ui.openDetachedElement({element,title,id,classes:[],onClose})` moves a live UI element into a native Foundry 14 browser window and returns its host Application. `id` is a prefix for an ephemeral window identifier. Closing that host or its browser restores the element before invoking `onClose`; listeners and live state stay on the same node. The original Foundry tab must stay open. Popup errors leave the source UI intact. `ui.hostWindowOptions(sourceElement)` returns the render-window options for child forms in the same detached browser, or an empty object for the main workspace. `ui.confirm` accepts `renderOptions` and otherwise follows the focused native window. `ui.openItemPreview(item, renderOptions)` supports the same routing while preserving read-only behavior. These additions do not change Core's supported Foundry bounds; detached browser creation itself requires Foundry 14.

`ui.openChatMessage(message, renderOptions)` can route a native chat card to the originating detached browser. Without explicit options it follows the focused native window; sizing and stacking use that window’s viewport. Message visibility and request identity remain unchanged. Game Master’s pending-request opener supplies its panel’s host window.

`ui.createCollapsibleSection` accepts `compact: true` for a plain, single-line disclosure label without the standard section heading or description; the default remains unchanged. Saved Game Master Situation cards use this variant. Core’s `ml-field-action-row` places a labeled control and a natural-width action button side by side, aligned at their bottom edges; reward recipient and Award Rewards consume this component.


## Shared catalog hotfix

Core 0.10.2 keeps catalog item links at their natural width while the surrounding item-cell space expands. Marketplace Buy, Sell, and Transfer carts are capped at 240px beside listings and stack at narrow widths. Cart footers use the opaque theme-aware footer token. Marketplace and the Game Master reward picker consume the same shared catalog.

## Shared method wrappers

Global window patches use `registerMethodWrapper` from `scripts/ui/method-wrapper.js` during `init` or later. It registers through libWrapper when available, preserves wrapper chains and return values, and prevents duplicate registration for each module/method. Without libWrapper it chains the existing method. Feature-specific stacking remains in its owning module. Pass a registration callback defined in the consuming module so libWrapper attributes it to that module:

```js
import {registerMethodWrapper} from '../../morelord-core/scripts/ui/method-wrapper.js';
registerMethodWrapper(MODULE_ID, 'foundry.applications.api.ApplicationV2.prototype.setPosition',
  function(wrapped, ...args) { return wrapped(...args); }, 'WRAPPER', globalThis,
  (...args) => libWrapper.register(...args));
```

The shared `createMonsterCard` component accepts `showOrigin: true` (default: false) to display **World** for native world Actor UUIDs or **Server** for compendium UUIDs. The origin remains visible when `showDetails: false`. `actorSourceOrigin` in `scripts/ui/actor-identity.js` provides the same label for custom rows without changing names or UUIDs.


## Shared acquisition progress and scene readiness

`SearchRollManagerApp` in `scripts/ui/search-roll-manager-app.js` accepts `{moduleId, messageId, read, reopen, cancel, finalize}`. The caller supplies its authoritative session reader and transport callbacks, retaining visibility and duplicate-resolution rules. Craftworks and Game Master consume it. `watchSearchCancellation` closes their player windows on an authoritative cancelled request. The `ml-roll-progress` / `ml-roll-progress__row` component is shared by Harvest, Gather and the search manager; actions retain natural width.

`waitForSceneReady(scene, {timeoutMs = 30000})` in `scripts/services/scene-ready.js` resolves only when Foundry's canvas is ready for that Scene ID. Game Master and Encounters use it after activation/viewing rather than assuming the queued canvas draw has completed.

### Native reminder effect data

Shared source helper `temporaryEffectData` in `scripts/services/reminder-effects.js` prepares native Active Effect data for persistent reminders and timed effects. It sets `showIcon` to Foundry’s **Always** choice and sets `flags.dnd5e.isTemporary` for effects without finite duration or expiry, so reminders appear in the temporary-effect list without expiring. Finite durations and native expiry remain authoritative. Game Master’s mutation reminders and critical-result effects consume this helper; names, descriptions, changes, and stored identifiers remain caller-owned.

Delerium Search DCs and skill choices are defined in `scripts/services/delerium-search-rules.js`, shared by Core/Game Master and Craftworks. Outer City is DC 15; Inner City is DC 20; Arcana, Investigation, and Survival are allowed.

`deleriumSearch.start(zoneId, {nearCraterEdge: true})` stores the location flag and starts with one automatic party success. Both integrations reuse `deleriumSearchSetup` and `scoreDeleriumSearch` from the shared rules module; the location bonus is separate from each character’s check.

`actionCardHTML({dragHandle: true, ...options})` adds an opt-in grip surface separate from the primary action and control buttons. Bind the containing list with Core’s sortable service; existing cards omit the grip by default. Game Master Favorites consumes this shared option.

`users.activePlayerForActor` returns no active player when the character has assigned players and all are offline. Workflow callers then use their existing GM fallback. Active-owner fallback is retained for characters without a player assignment.
