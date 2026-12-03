# Changelog

What changed for people who use Shelf. Newest first.

## Unreleased

### Added
- Settings → About shows which build a copy was made from.
- Releases carry a proof of origin, so a download can be checked against this repo (`gh attestation verify`).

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
