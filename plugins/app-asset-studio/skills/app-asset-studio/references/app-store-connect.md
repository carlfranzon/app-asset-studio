# Publishing an Export to App Store Connect

Publishing replaces the screenshots and creatives of the user's App Store listing, so do it only when the user asks, and confirm the app, version and Locales before the first publish.

Studio publishes an App linked to App Store Connect itself (`update_app`'s `ascConnectionId` and `ascAppId`, both found with `list_asc_connections`; the owner adds the Connection at `<instance>/settings/app-store-connect`). Without a link, use the `asc` CLI at the end of this page.

## With Studio

1. **Check the Export.** It is `complete` (or `partial` with nothing you need missing), you looked at it (SKILL.md steps 10–11), and its Campaign belongs to the App.
2. **Find the Listing.** `list_listings({ appId })` for the version the user names; with none yet, `pull_listing({ appId, version })` creates it. App Store Connect needs the version and each Locale's localization before images can go there: when the plan blocks with `no_version` or `no_localization`, push the Listing first (SKILL.md → Pushing a Listing).
3. **Plan.** `plan_export_publish({ listingId, exportId })`, with `locales` or `formats` when the user wants only some. Show the user, per Locale and Format, the `target`, how many files are `replaced` and how many `files` go up. Wait for their go-ahead unless they told you to publish.
4. **Clear `blocked`.** `not_rendered`: `retry_export`, then plan again. `placement_clash`: the Export has a Universal Asset and a header or search image for one Locale; ask which to publish and plan again with `formats`. `wrong_platform`: Mac screenshots go to the Mac version, `platform: "MAC_OS"`. `not_editable`: the version has left Prepare for Submission, so publish to the next version. `too_many`: App Store Connect takes 10 screenshots per display type; drop Slides and re-render.
5. **Apply.** `apply_push_plan({ planId })` answers at once with `status: applying`. A refusal names its `reason` (expired, asc_changed, export_gone, nothing_to_publish): plan again and show the new plan; for nothing_to_publish, clear `blocked` first.
6. **Poll.** `get_push_plan({ planId })` every 15–30 seconds; `progress` counts the (Locale, Format) targets done, failed and pending. Done when the status is `applied`, `partial` or `failed`. A failed result's `error` says what App Store Connect refused (often a file's size); fix it, re-render if needed, and plan again for that Locale and Format.

Report what went up per Locale and Format and any failure. Studio never submits the version for review: tell the user to submit it in App Store Connect when they're ready.

How the files map: `iphone-6.9` → screenshot set `APP_IPHONE_67` (the API's name for the 6.9" slot), `iphone-duo` → `APP_IPHONE_DUO`, `ipad-13` → `APP_IPAD_PRO_3GEN_129`, `mac` → `APP_DESKTOP`; `product-page-header`, `search-result` and `universal` → Asset Library placements `PRODUCT_PAGE_HEADER_ASSET` and `APP_STORE_SEARCH_RESULTS_ASSET` (a Universal Asset fills both). The One-Pager and Custom Formats stay out of App Store Connect: they are for promotion elsewhere.

## Without a link: the `asc` CLI

Check it is installed and signed in with `asc auth doctor`. Each file's `placements` list in `manifest.json` says where it goes (`APP_SCREENSHOT`, `PRODUCT_PAGE_HEADER_ASSET` or `APP_STORE_SEARCH_RESULTS_ASSET`; a `universal` image lists the last two, and a One-Pager or Custom Format has an empty list). Every PNG is already flattened RGB at the exact size Apple accepts.

- **Screenshots**: `asc screenshots upload` per Locale and device type. iPhone 6.9" uploads as `--device-type IPHONE_69` and lands in an `APP_IPHONE_67` set; iPhone Duo uploads as `IPHONE_DUO` into `APP_IPHONE_DUO`; iPad 13" uploads as `IPAD_PRO_3GEN_129` into `APP_IPAD_PRO_3GEN_129`; Mac uploads as `DESKTOP` into `APP_DESKTOP`. Upload in Slide order (each file's `position`).
- **Creatives**: `asc asset-library images upload --output json` and read `imageId` from its output (not `data.id`). Then attach it per version localization with `POST /v1/appAssetLibraryPlacements`, `placementType` `PRODUCT_PAGE_HEADER_ASSET` or `APP_STORE_SEARCH_RESULTS_ASSET`.
- Check the accepted sizes with `asc screenshots sizes --all` and `asc asset-library specs --output json` when Apple rejects a file.

To replace or remove uploads, list what is there first, and confirm the end state matches what the user wants:

1. Screenshots: `asc screenshots delete --id <id> --confirm` per screenshot, then `asc api DELETE /v1/appScreenshotSets/<setId> --confirm` for a set the upload created.
2. Creatives: `DELETE /v1/appAssetLibraryPlacements/<id>`, then `asc asset-library images delete --id <imageId> --confirm`.
3. Every screenshot upload also adds an `APP_SCREENSHOTS_AND_PREVIEWS` image to the app's Asset Library, and deleting the screenshot doesn't always remove it. Afterwards, list the library with `asc asset-library images list --library-id <appId>` and delete the images with no placements.

Without `asc` either, hand the user the ZIP and the manifest: any App Store upload tool can take it from there.
