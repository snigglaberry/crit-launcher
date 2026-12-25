# Theme UI verification

Verified December 6, 2026 against the saved `index.html` and theme assets.

The desktop browser preview used a mocked `pywebview.api`, two clearly named preview instances, no accounts, and version 2.0. These checks exercise the frontend and API dispatch. They do not launch Minecraft, download a game, or exercise native window integration.

## Design decisions

- Direction follows the user's Wii Menu reference and requested centered theme slideshow. The existing launcher supplies the typography and settings structure.
- ENERGY 2 / RHYTHM 2 / MOTION 2: the focused preview is the main visual; smaller neighbors retain browsing context; transitions explain selection changes.
- Silver frames, blue selection outlines, the curved dock, channel artwork, and the glove pointer identify the requested Wii theme. Wii uses a fixed light palette and preserves the preferred mode for other themes.
- The settings gear identifies the dock's Settings action. Carousel arrows indicate previous and next; they have no background or border.
- Tint, scale, and tilt distinguish neighboring previews. A small shadow marks the focused preview. The slideshow does not advance automatically.
- Theme descriptions and Apply theme sit below the focused preview. Website links appear on hover or keyboard focus. Color and Color mode belong to Personalization.
- Desktop scope follows the user's instruction. No phone preview or mobile-specific implementation was added.

## Recorded interactions

| Control or state | Observed result |
| --- | --- |
| Home Instances heading | Visible above Roblox's instance row, which contained the two preview instances. |
| Carousel next / previous | Advanced to the adjacent theme and updated its name and details without applying it. |
| Carousel vertical wheel | Scrolled from Wii to Roblox; the applied theme stayed Default. Horizontal scrolling uses the native scroll track. |
| Carousel keyboard | Home, End, ArrowLeft, and ArrowRight select previews; End reached Wii and disabled Next. |
| Carousel boundaries | First and last previews stayed inside the track; Previous and Next disable at the corresponding ends. |
| Theme website hover | Link opacity changed from 0 to 1 on the featured preview. The element is a native anchor. |
| Theme website keyboard | Tab reached the visible website link; Enter dispatched `open_url` to the Crit Launcher address. |
| Roblox website click | Dispatched `open_url` to `https://critlauncher.xyz`. Fallout uses the same address in source. |
| Preview / Apply | Browsing Roblox left Default applied. Apply changed the style to Roblox, saved `ui_style`, and disabled the Applied button. |
| All ten Apply actions | Default, Minecraft, Microsoft, Modrinth, FastClient, SKlauncher, Leather, Fallout, Roblox, and Wii each applied and saved the corresponding style. |
| Settings reopen | Returned to the applied Default preview, disabled Previous and Applied, and centered the card within 0.5 CSS pixels. |
| Personalization location | Both Color and Color mode resolve to `st-pane-personalization` after a full source refresh. |
| Accent and mode controls | Purple, blue, light, dark, and OLED clicks changed the selection and dispatched the corresponding settings save. |
| Custom color picker | Opened; Escape closed it while Settings remained open. |
| Roblox / Wii preferences | Purple + OLED on Roblox became light on Wii, then returned to purple + OLED on Roblox. |
| Wii Settings gear | A real click opened Settings. The button has the Settings accessible name and a settings SVG. |
| Wii pointer | Computed cursor references the packaged `wii-pointer.svg` with hotspot 19,4. Text fields and disabled controls retain their respective cursor exceptions. |
| Wii channel dialog | Opened with the instance name as its accessible title and focused Wii Menu. |
| Wii dialog keyboard | Tab cycled through Manage, Start, Close, and Wii Menu without leaving the dialog. Escape closed it and returned focus to the instance channel. |
| Wii successful mocked Start | Closed the dialog, selected Preview Vanilla, dispatched launch, and displayed launching feedback. |
| Wii selection error | Left the dialog open, restored the enabled Start button, and displayed the selection error. |
| Wii running / installing | Start showed disabled Running or Installing text for the respective state. |
| Wii Manage | Selected the instance and opened the Instances page. |
| Wii activity with work | Showed the installing instance, Downloading assets at 42%, the running instance, and an activity count of 1. |
| Wii earlier state checks | Empty instance/activity views, creation/import, destination channels, paging, grid keyboard movement, and launch failure were exercised in the same mock preview session. |
| Fallout preservation | Exact `CRIT LAUCHER` wordmark, green CRT presentation, sharp corners, and centered text statistics remain. Root and body filters are both none, preserving image colors. |

## Layout and accessibility evidence

- The desktop viewport was 1006 by 626 CSS pixels. The refreshed carousel showed Fallout and Wii neighbor titles beside the larger Roblox preview.
- Thirty theme/mode combinations showed no document horizontal overflow. Sampled theme descriptions, titles, palette notes, mode labels, and accent values had a minimum computed text contrast of 5.60:1 against their composed background colors. This is a scoped component check, not a whole-application WCAG conformance audit.
- Twenty compact dialog cases covered all ten themes at requested dialog widths of 800 and 880 CSS pixels. Theme panes had no horizontal overflow and the focused preview stayed visible.
- Reduced-motion dialog checks returned zero-duration preview transitions.
- Preview buttons have accessible names, pressed state, and managed keyboard focus. Theme links are sibling anchors rather than nested interactive elements. The carousel has a native group role and accessible description.
- Preview images loaded after a full source refresh and have reserved dimensions/aspect ratios. No third-party script was introduced.
- The final refreshed document reported no browser console errors during the checked flows. An earlier Minecraft check reported a missing `minecraft.ttf`: the existing loader normally requests this through `ensure_mc_font`, which the preview mock does not implement. Font fallback/download in the native app was not verified here.

## Scoped antislop delivery gate

| Rules | Status and evidence |
| --- | --- |
| R-02, R-15, R-16 | PASS: new labels describe their action, including Apply theme, Start, Manage, and Settings; added copy contains no em dashes or marketing claims. |
| R-03 | PASS within the requested desktop scope: compact dialog checks had no horizontal overflow. Mobile work was explicitly excluded by the user. |
| R-17, R-18, R-36, R-38 | PASS: runtime state supplies activity data; preview instances and percentages are test fixtures. No invented customer, security, or performance claims were added. |
| R-23, R-37 | PASS: the user's Wii reference, cursor request, and slideshow direction authorized the local theme artwork and layout. |
| R-24, R-26, R-35 | PASS for the changed controls: recorded interactions above show destinations, API dispatch, Apply behavior, and dialog actions in a running preview. Native execution remains outside this check. |
| R-25 | PASS for the measured text sample: all checked pairings exceeded AA text thresholds; minimum 5.60:1. |
| R-27 | PASS: empty activity/instance states, disabled running/installing states, and selection/launch errors give explicit feedback. |
| R-32, R-39 | PASS for the checked controls: native buttons/anchors, names, visible focus, keyboard browsing, link reveal, dialog focus containment/return, and Escape behavior. The user-requested glove replaces the ordinary pointer in Wii only. |
| R-33 | PASS: feature changes are in the source assets; no source-rewriting helper ships with the feature. |
| R-34 | PASS for the changed panels: all ten themes and all three mode preferences were exercised; fixed-palette themes keep their intended effective mode. |
| R-40 | PASS for the added preview media: dimensions and aspect ratios reserve layout space; all three SVG previews loaded. Core Web Vitals were not measured. |
| Purpose gate and R-01, R-04, R-06, R-07, R-08, R-09, R-12, R-14, R-19, R-22 | PASS: the written design decisions explain the palette, icons, typography, artwork, carousel hierarchy, real status labels, and selection motion. |
| Quality locks R-05, R-11, R-20, R-21, R-29, R-30, R-31 and C-1 through C-5 | PASS within this edit: the Wii reference and existing themes supply the identity, controls support instance/theme decisions, palette preferences survive switching, and the evidence distinguishes mocked behavior from native execution. |

Untouched blocks outside this edit include accounts, installation engines, native title bars, existing general settings, and the remainder of the application. This report is not a full application audit.

## Regression and execution limits

- `python -m unittest discover -s tests`: 55 tests, 53 passed and 2 skipped because Node is unavailable.
- `git diff --check`: passed; Git reports existing LF/CRLF conversion warnings separately.
- No executable was built. Native Linux/AppImage execution was not tested on this Windows machine.
- No commit, push, release, or publication was performed. `dist/crit.exe` predates these source changes.

## Fallout Home and screenshots follow-up

Verified December 7, 2026 in the desktop preview, using the same mock bridge approach. Screenshot fixtures are labelled Preview screenshot and are generated only inside the browser test session. File deletion tests use temporary directories.

### Direction and decisions

- Fallout keeps the requested green CRT appearance and sharp corners. ENERGY 2 / RHYTHM 2 / MOTION 1 for this edit: the clock is the primary widget value; the activity widget supports it; interaction motion is limited to hover and pressed feedback. Existing CRT treatment is retained at the user's request.
- The two widgets stack in the former skin column, with the changelog preserved in the right column. Their borders match the changelog frame and separate time from runtime activity.
- The local clock and date come from the device; playtime, running count, installations, and library count come from launcher state. Fallout skips and cleans up the Home skin renderer.
- Screenshot thumbnails include filenames and dates so the user can identify an image before opening it. Preview colors stay unchanged by a page color filter.
- Share offers Copy image where the host exposes clipboard support, plus Save copy and Open folder for attaching or dragging the image into a chat. Copy failures explain the fallback. This flow does not upload images.
- Delete sits apart from the other viewer actions and requires a second confirmation that names the file. Cancel receives initial focus.
- Folder, save, delete, copy, and directional icons reuse the launcher's visual vocabulary and identify actual file operations or previous/next navigation. Thumbnail scaling confirms hover; reduced motion removes it. The viewer reserves image space while loading.

### Recorded interactions and states

| Control or state | Observed result |
| --- | --- |
| Fallout Home | Skin column hidden and renderer cleared; two 238px-high widgets stacked with a 16px gap; changelog remained beside them. |
| Local time | Device-local time and date appeared; fixture playtime displayed 1h 30m. |
| Activity | One mocked running instance plus one installation displayed 1 running and 1 installation in progress; a live two-minute session increased playtime to 1h 32m. Clearing activity restored the idle state. |
| Gallery Open folder / Refresh | Clicks dispatched the screenshot-folder API and reloaded the selected instance. Refresh returned keyboard focus to its replacement button. |
| Thumbnail / Gallery | Click opened the named full-size preview. Gallery returned focus to the originating thumbnail. |
| Save copy | Viewer and Share-panel clicks dispatched the selected instance and filename. A forced save error showed feedback, re-enabled controls, and restored focus. |
| Share | Click opened sharing choices and focused Copy image. Escape closed the panel and returned focus to Share while keeping the screenshot dialog open. |
| Copy image | The preview host rejected the clipboard write; the panel displayed the Save copy fallback. Native clipboard success was not verified. |
| Clipboard unavailable | With clipboard image support absent in the fixture, Copy image was omitted and working Save copy / Open folder choices remained. |
| Share Save copy / Open folder / Close | Clicks dispatched their corresponding APIs or closed the panel and returned focus to Share. |
| Delete / Cancel | Confirmation named the image and focused Cancel. Cancel and Escape preserved the screenshot and returned focus to Delete. |
| Delete failure / retry | Forced API failure retained the image, showed the error, and re-enabled confirmation. Retrying succeeded and displayed the next remaining image. |
| Delete final image | Returned to the F2 empty state and focused Open folder. Other instance fixtures were unaffected. |
| Previous / Next | Clicks and ArrowLeft / ArrowRight changed the image; end controls were disabled; the position label reflected the remaining collection. |
| List loading / error | Loading explicitly named screenshots. A failed listing offered Refresh; retry recovered. |
| Preview error | Failed image fetch showed a preview error while Save copy and Gallery remained available. |
| Instance request race | A delayed response for Preview Vanilla did not overwrite the newer Preview Fabric gallery. |
| Screenshot dialog | Named by the instance screenshot heading, initially focused Open folder; Tab and Shift+Tab wrapped inside it. Escape closed it, returned focus to the opener, and invalidated pending rendering. |

### Scoped delivery gate

| Rules | Status and evidence |
| --- | --- |
| R-02, R-15, R-16 | PASS: new labels name file actions and runtime values; new copy contains no em dashes or marketing claims. |
| R-03, R-34 | PASS within the requested desktop component scope: screenshot gallery, viewer, and sharing panel were exercised across all ten themes and three mode preferences; no internal horizontal overflow in the screenshot body or dialog. Mobile remains outside the user's requested scope. |
| R-17, R-18, R-36, R-38 | PASS: device time and runtime data supply widget values; named mock instances and labelled screenshots are verification fixtures. No claims or customer identities were added. |
| R-23, R-37 | PASS: the user specified two stacked widgets, skin removal, retained changelog, and screenshot sharing/deletion; the existing launcher supplies the design direction. |
| R-24, R-26, R-35 | PASS for frontend interaction and backend unit coverage: the recorded actions above ran in the preview; temporary-file tests exercised real export/deletion behavior. Native file-dialog and clipboard integration remain unverified. |
| R-25 | PASS for sampled screenshot text: 30 theme/mode combinations, minimum computed contrast 5.16:1, including filenames, dates, action labels, summary, and sharing-panel text against composed backgrounds. This is not a whole-app accessibility audit. |
| R-27 | PASS: loading, empty library/gallery, failed listing/image/save/delete, unavailable clipboard, and retry behavior are implemented; the changed screenshot states were exercised above. |
| R-32, R-39 | PASS for changed controls: native named buttons, visible focus styles, keyboard navigation, modal focus containment/return, Escape, disabled boundaries, and reduced-motion thumbnail styling. |
| R-33, R-40 | PASS: edits live directly in source; thumbnails have intrinsic dimensions and the viewer reserves an aspect-ratio region; no external scripts were added. Web Vitals were not measured. |
| Purpose gate, quality locks, and C-1 through C-5 | PASS within this edit: the decisions above explain palette, layout, type hierarchy, spacing, frames, icons, and motion; tests distinguish mock API dispatch from native execution. |

Untouched blocks outside this follow-up include the theme carousel, account flows, game installation, and native window chrome. At the 1000px preview width the existing Wii titlebar extended 8px beyond the document; the changed screenshot dialog had no internal overflow. The console reported the known missing `assets/minecraft.ttf` when checking Minecraft; the mock bridge does not provide its native font download. No other console errors were reported during these checks.

### Updated regression results

- `python -m unittest discover -s tests`: 66 tests, 63 passed and 3 skipped (two need Node; one needs Windows symlink permission).
- Screenshot coverage includes selected-file deletion, rejection of invalid paths and unknown instances, metadata/image reads, export cancellation, source preservation, permission errors, and correct folder targeting. Symlink coverage is present but skipped on this PC.
- The bridge API inventory includes `save_screenshot`, `delete_screenshot`, and `open_screenshots_folder`.
- `git diff --check` passed, with Git's LF/CRLF conversion warnings.
- No executable build or publication was performed.

## Verity and direct screenshot copying

Verified December 7, 2026. This follow-up supersedes the earlier Share panel and Save copy behavior described above. The screenshot viewer now has Copy image and Delete; the gallery still offers Open folder. Copy image invokes `copy_screenshot` through the desktop bridge, replacing the browser clipboard flow and `save_screenshot` API.

### Direction and implementation

- The user's direction is Default's desktop layout with yellow everywhere, smiley faces replacing visuals, and repeated lowercase `verity` replacing visible text. ENERGY 3 / RHYTHM 2 / MOTION 1: the yellow palette and repeated smile motif provide the identity, Default supplies layout, type hierarchy, spacing and corner shapes, and interaction motion provides feedback.
- Yellow surfaces use dark yellow text and borders to retain contrast within the requested palette. Verity keeps a fixed light presentation while preserving the preferred color mode for other themes. Its saved Windows title-bar fallback also uses yellow.
- A local SVG smile replaces displayed images and SVG icons, skin canvases have a smile background, and a repeating smile texture replaces the Home background. Image files, screenshots and skin data remain intact. Verity does not recolor the pixels copied to the clipboard.
- Visible text repeats once per seven original characters, rounded up. Original text nodes and accessible names remain available to the launcher; changing themes unwraps them. Field masks show repeated `verity` while retaining real values and input behavior. Placeholders and titles restore when leaving Verity.
- The new carousel option uses the existing preview and explicit Apply theme flow. Its website link uses `https://critlauncher.xyz` and the existing hover/focus reveal behavior.
- Direct copying uses a Windows DIB image with system-owned movable memory after a successful clipboard transfer, or a PNG passed to `wl-copy` on Wayland / `xclip` on X11. The action disables viewer controls during copying, reports success or failure, and allows retries. Filename and instance validation runs before clipboard access.

### Recorded interactions and results

| Control or state | Observed result |
| --- | --- |
| Themes / Verity / Apply theme | The eleventh theme appeared in the existing carousel. Clicking Apply saved `ui_style: verity` through the mock bridge and displayed the yellow layout, smiles and repeated text. |
| Verity website | Its link dispatched `open_url` with `https://critlauncher.xyz` in the final refreshed preview. |
| Text lengths | Home became one `verity`; the longer fixture changelog paragraph became fifteen repetitions. |
| General settings input | Filling the Java arguments field retained `-Dpreview.verification=true` as its real value while displaying four repetitions. Its mask aligned with the input and ignored pointer events. Leaving Verity removed the mask and revealed the original value. The fixture value was cleared after checking. |
| Switching to Default | Removed all text wrappers and field masks, restored the Java placeholder, preserved changelog text, and restored the previous OLED preference in the recorded mode test. |
| Main navigation | Home, Instances, Addons, Skins and Servers opened under each of the three mode preferences: fifteen cases, with no document or page horizontal overflow. Verity's effective mode stayed light. |
| Viewer Copy image | Click dispatched `copy_screenshot("Preview Vanilla", "preview-1.png")`, showed success feedback and restored the button. Share and Save copy controls were absent. |
| Slow copy | A deferred mock response displayed Copying... and disabled viewer controls. Resolving it restored the controls. |
| Copy failure and retry | A forced API error showed its message, restored Copy image and retained focus. Enter invoked the action again after clearing the error. |
| Delete | The existing confirmation opened with Cancel focused; Escape dismissed it. The earlier temporary-file deletion regressions still pass. |
| Screenshot theme coverage | All eleven themes and three mode preferences, thirty-three combinations, retained Copy image without Share and had no internal dialog/body horizontal overflow. |
| Keyboard focus | In the final refreshed Verity viewer, Tab reached Copy image and showed a solid 2px dark yellow outline. Escape closed the screenshot dialog. |

### Scoped delivery gate

| Rules | Status and concrete evidence |
| --- | --- |
| R-02, R-15, R-16 | PASS: Copy image and Copying... describe the action; Verity's repeated text follows the explicit request. Added copy has no em dashes or marketing claims. |
| R-03, R-34 | PASS within the requested desktop scope: fifteen Verity page/mode cases and thirty-three screenshot theme/mode cases had no internal horizontal overflow. Mobile remains outside this task. |
| R-17, R-18, R-36, R-38 | PASS: real launcher content is preserved beneath visual substitutions; preview instances and canvas screenshots are verification fixtures. No factual metrics or identities were invented. |
| R-23, R-37 | PASS: the user explicitly requested yellow, smiley images, repeated Verity text and Default's layout, authorizing the local smile asset and theme direction. |
| R-24, R-26, R-35 | PASS for the changed frontend flow and backend unit coverage: recorded Apply, website, navigation, input, copy, retry and confirmation interactions ran in the preview. Native clipboard paste remains unverified. |
| R-25 | PASS for Verity's four text/surface pairings: computed ratios range from 7.31:1 to 8.49:1 for `#514700` text. Focus uses the same dark yellow. Existing screenshot text contrast evidence applies to the retained palettes. This is not a whole-app accessibility conformance claim. |
| R-27 | PASS for changed copy states: pending, success and failure/retry were exercised; the gallery retains its existing loading, empty and error states. |
| R-32, R-39 | PASS for changed controls: named native buttons, original accessible text, Tab/Enter, Escape, visible focus, disabled busy state and reduced-motion styling. Verity intentionally substitutes visible action wording and icons per the user's direction. |
| R-33, R-40 | PASS: changes are implemented in source; the smile preview has dimensions and uses the existing reserved carousel area. No third-party script was introduced; Web Vitals were not measured. |
| Purpose gate, liveliness and quality locks | PASS within this edit: the decisions above record the palette, Default layout/type/spacing, smile asset, texture and interaction feedback purposes. Explicit user direction supplies the repeated visual motif and fixed yellow palette. |
| C-1 through C-5 | PASS within the recorded scope: launcher values survive visual substitutions, existing actions remain wired, busy/error states recover and evidence separates mock dispatch from native clipboard operation. |

Untouched blocks include account and game installation behavior, the existing Fallout widgets, Roblox/Wii layouts, and their existing actions. The main-page checks verify navigation and layout rather than every launcher operation. The theme/mode sweep reported only the known missing `assets/minecraft.ttf` resource, whose mock bridge does not implement native font download. The final refreshed Verity preview reported no console errors.

### Current regression results and limits

- `python -m unittest discover -s tests`: 70 tests, 67 passed and 3 skipped (two require Node; one requires Windows symlink permission).
- Clipboard tests check DIB headers/dimensions, PNG conversion, Wayland/X11 command selection, missing-tool feedback, and Windows allocation ownership after successful/failed transfers, without changing the real desktop clipboard.
- Screenshot tests cover selected image targeting, source preservation, busy-clipboard feedback, invalid filenames/unknown instances, listing and image reads, deletion and folder targeting. API inventory and packaged theme assets checks pass.
- Native copy/paste, Linux/AppImage execution and Windows title-bar rendering remain unverified. Linux clipboard copying requires `wl-clipboard` or `xclip`, documented in the README.
- `git diff --check` passed, with Git's LF/CRLF conversion warnings.
- No executable build, commit, push or publication was performed.
