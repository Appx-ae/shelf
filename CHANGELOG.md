# Changelog

What changed for people who use Shelf. Newest first.

## Unreleased

### Fixed
- On Windows, "Restart to update" no longer opens the installer window. Shelf closes, updates and opens again by itself.
- On Windows, Shelf opens at the end of the installer when "Run Shelf" is ticked. It could stay closed.

## 1.7.1

### Added
- Every card, and the box that opens from it, shows when the link was saved.

### Changed
- Adding a link or file you already have opens the card that is already there and says when you saved it. From the Chrome extension it also brings Shelf forward.

### Fixed
- The same link with a tracking ending (utm, fbclid, gclid and the like) is no longer saved as a second card.
- Connecting Cloudflare R2 right after turning R2 on: Shelf waits for Cloudflare to get it ready and says so, instead of "fetch failed".

## 1.7.0

### Added
- A notification when a new version is ready, once per version and never while Shelf is saving links, backing up or moving your library. Click it to restart and update.
- After an update, Shelf shows once what is new.

## 1.6.0

### Changed
- A new frosted-glass look: the sidebar and the main area are floating glass panels, with rounded capsule controls and one blue accent. On the Mac the window itself is see-through glass; on Windows the same look sits on a solid backdrop.
- Motion: cards rise in one after another when you switch view and pop in when saved, the sidebar highlight slides to the category you pick, boxes open with a soft spring, and a faint light follows the pointer across a card. All of it is switched off when "Reduce motion" is on.
- Settings always opens at the top, with no outline around the box.

## 1.5.1

### Added
- Settings → Chrome extension → **Get the extension**: Shelf now carries the Chrome extension with it and puts it in your Documents, ready for Chrome.
- A 25-second animated walkthrough of adding the extension to Chrome (**Watch how to add it**), with the steps written next to it.
- Settings → About shows which build a copy was made from.
- Releases carry a proof of origin, so a download can be checked against this repo (`gh attestation verify`).

### Changed
- Clicking outside Settings, the edit box or a saved page closes it, the same as Cancel.
- Scrollbars are thinner and use the app's own colours.

## 1.5.0

### Added
- Shelf updates itself: it downloads a new version in the background and offers "Restart to update". Settings shows the version and a "Check for updates" button.
- Settings has an About section with the license and the official download page.

### Changed
- The Mac app is signed with a Developer ID and notarized by Apple, so macOS opens it without a warning.
- License: Shelf is now under the PolyForm Noncommercial License 1.0.0 (free for personal use; selling it or using it in a business needs written permission). Versions 1.0.0 to 1.4.0 stay under the MIT License.
- Installer file names: `Shelf-X.Y.Z-arm64.dmg`, `Shelf-X.Y.Z.dmg`, `Shelf-Setup-X.Y.Z.exe`.

## 1.4.0

### Added
- Add files with no link (PDF, Word, text) by dropping them on the window or with **Add file**.
- A **PDFs & files** section in the sidebar.

Earlier versions: see the [releases page](https://github.com/Appx-ae/shelf/releases).
