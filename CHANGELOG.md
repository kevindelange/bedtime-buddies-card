# Changelog

All notable changes to this project are documented in this file. The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [1.1.1] - 2026-12-30

### Fixed

- On some Android phones a buddy, or part of the drawing, no longer blinks out for a moment after a tap or at the end of the ritual.
- Buddies no longer go missing in the theme picker when you swipe through it. The previews now stand still.
- Picking a theme now also works when a small finger slides a little or stays down long. A real swipe still moves through the themes.

## [1.1.0] - 2026-12-11

### Added

- A jungle theme: tuck in a tiger cub, a monkey and a toucan on the branches of a big jungle tree, one by one. The setting sun glows behind the trees and fades with every animal, and at the end the moon rises in a gap in the canopy and fireflies keep watch.
- A mountains theme: tuck in a bear cub, a moose and a beaver by a mountain lake. The last light on the peaks fades with every animal, and at the end the northern lights keep watch.
- Choose the themes in the visual editor (`themes`). With more than one, you pick one each time the screen opens, from a small live preview of each, before the ritual starts; swipe through them when they do not all fit. The arrow at the top left takes you back to pick another one; the ritual then starts over and the lullaby stops.
- German, French, Spanish and Italian. The card follows your Home Assistant language, including regional variants such as de-CH or es-419.

### Changed

- **Breaking:** the card is now called Bedtime Buddies Card, a name that fits every theme. The card type is now `custom:bedtime-buddies-card` and the file `bedtime-buddies-card.js`. In HACS, remove Bedtime Stars Card and its custom repository, add `https://github.com/kevindelange/bedtime-buddies-card` with type Dashboard and download it; then change the type in your dashboard's YAML.
- **Breaking:** `star_actions` is now called `actions`, as not every theme has stars. The old name no longer works and shows an error: rename it in your YAML, or set the actions again in the visual editor.
- The stars theme now looks out of a child's bedroom window: the stars wake up in the sky outside, above a sleeping town, and a cuddly sloth sits on the windowsill. The lamp in the room goes down and the town's lights go out with every star; at the end the moon and the sloth fall asleep. This replaces the hills and the house.
- The goodnight lines rise a little as they fade in.
- The visual editor names the actions after the taps, the same in every theme: "Action for the 1st tap" and "When all three are done".
- The good-night lines go with the theme. In the visual editor, turn on "Change the text" to write your own; they then hold for every theme. A line can no longer be left empty there; in YAML, `""` still leaves it out.
- A friendlier, rounded font (Nunito) in the scene, the same on every phone. It comes with the card, so it works offline and never loads anything from the internet.
- The dashboard card looks like a Home Assistant tile: it follows your dashboard's theme, light or dark, with a small moon icon instead of the dark night sky. Its title and subtitle are the same in every theme: "Bedtime buddies" and "Time to say goodnight", or set your own.

### Fixed

- A bell or the lullaby that was still playing when you closed the screen, or went back to pick another theme, no longer goes on afterwards.
- The bells and the lullaby no longer crackle now and then on a busy phone: the card now prepares them in the background when the screen opens, instead of making every sound while it plays.

## [1.0.1] - 2026-12-08

### Fixed

- `on_complete` no longer cuts off the last star's action when both change the same light. It now waits until the last `transition` of the star actions is over, plus a second, and still runs when the screen was closed in the meantime.

## [1.0.0] - 2026-12-07

First release.

### Added

- Dashboard card (`custom:bedtime-stars-card`): a slim night-sky button that opens the ritual. In sections views it is as high as its content.
- A full-screen bedtime ritual with three sleeping stars to wake up, in any order. A tap, a long press or a swipe on a star all count; scrolling, zooming and swiping cannot break it.
- An optional action per star (`star_actions`), in the order the stars wake up, and one more when all stars are awake (`on_complete`). Actions use `perform-action`; the older `call-service` format works too. `confirmation` is ignored.
- A small warning sign for parents when an action fails. Your child does not notice.
- The ending: a sleeping moon rises, a lullaby plays, the good-night text appears, the house falls asleep and the stars stay awake to keep watch. Optionally closes by itself (`auto_close`).
- Good-night text with the child's name (`child_name`, `goodnight_text`, `goodnight_subtext`). Each line can be changed or left out.
- Soft bells and a lullaby made with Web Audio (no audio files). Sound, lullaby and vibration can be turned off.
- A short vibration per star in the Home Assistant app (Android and iPhone) and in Android browsers.
- Only the close button closes the screen. The back button and Escape do nothing while it is open, and Home Assistant's own dialogs (such as the card editor) stay open behind it.
- Visual editor with a collapsible panel per action.
- English and Dutch, following the Home Assistant language.
- Reduced motion support: stars fade in instead of bouncing.

[Unreleased]: https://github.com/kevindelange/bedtime-buddies-card/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/kevindelange/bedtime-buddies-card/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/kevindelange/bedtime-buddies-card/compare/v1.0.1...v1.1.0
[1.0.1]: https://github.com/kevindelange/bedtime-buddies-card/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/kevindelange/bedtime-buddies-card/releases/tag/v1.0.0
