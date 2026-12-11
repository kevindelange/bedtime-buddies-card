# Bedtime Buddies Card

A bedtime ritual for young children, on your [Home Assistant](https://www.home-assistant.io/) dashboard.

Your child says goodnight to three bedtime buddies, one by one. In the stars theme, your child looks out of the bedroom window and wakes up three sleepy stars, so they can watch over your child all night; in the jungle and the mountains, your child tucks in three animals. Every buddy can run a Home Assistant action of your choice, such as dimming the lights. When all three are done, a lullaby plays and the moon falls asleep, while the stars, the fireflies or the northern lights keep watch.

<p align="center">
  <img src="https://raw.githubusercontent.com/kevindelange/bedtime-buddies-card/main/docs/images/bedtime-stars.gif" alt="Waking up the three stars outside the bedroom window one by one, until the moon and the sloth fall asleep" width="300">
</p>

<p align="center">
  <img src="https://raw.githubusercontent.com/kevindelange/bedtime-buddies-card/main/docs/images/theme-stars.png" alt="Stars: all stars awake outside the bedroom window, the moon and the sloth on the windowsill asleep: Sleep tight, Mila" width="250">
  <img src="https://raw.githubusercontent.com/kevindelange/bedtime-buddies-card/main/docs/images/theme-jungle.png" alt="Jungle: a tiger cub, a monkey and a toucan asleep in a big tree, while fireflies keep watch" width="250">
  <img src="https://raw.githubusercontent.com/kevindelange/bedtime-buddies-card/main/docs/images/theme-mountains.png" alt="Mountains: a bear cub, a moose and a beaver asleep by a mountain lake, under the northern lights" width="250">
</p>

## Why I made this

Our daughter likes to be in control at bedtime, and one thing she always wanted to do herself was turn off the lights before going to sleep. She used to do that in the Hue app on my phone. But regular buttons are not made for a toddler: a tap turned into a long press, a small swipe scrolled the page, and the light stayed on.

So I made something for her instead. She wakes up the stars herself, and with every star the lights go down a bit more. She is still the one who turns off the lights, only now it is a calm little ritual instead of a fight with an app.

If your child likes to help out at bedtime too, I hope it works as well for you.

## Features

- **Made for small hands.** It fills the screen, so scrolling, zooming and swiping cannot break it. A tap, a long press or a swipe on a star or an animal all count.
- **An optional action for each tap.** The stars and animals can be tapped in any order: the first one runs the first action, the second one the second action, and so on.
- **One more action at the end**, when all three are done.
- **Three themes.** Wake three sleeping stars; tuck in a tiger cub, a monkey and a toucan in a big jungle tree, while fireflies keep watch; or tuck in a bear cub, a moose and a beaver in the mountains, while the northern lights keep watch. Turn on more than one, and you pick one each time you open it; the arrow at the top left takes you back to pick another.
- **Gentle sound.** Soft bells and a short lullaby. No audio files, so it also works offline.
- **A short vibration per tap** in the Home Assistant app (Android and iPhone) and in Android browsers.
- **Only a parent closes it.** It closes with the button at the top right. The back button and Escape do nothing while it is open.
- **Six languages**: English, Dutch, German, French, Spanish and Italian, following your Home Assistant language. The visual editor is translated too.
- **Reduced motion.** With reduced motion turned on in your phone's settings, nothing bounces or floats: the stars fade in and the animals simply fall asleep.

## Installation

Requires Home Assistant 2024.8 or newer.

### HACS

1. In HACS, open the menu (⋮) → **Custom repositories**.
2. Add `https://github.com/kevindelange/bedtime-buddies-card` with type **Dashboard**.
3. Search for **Bedtime Buddies Card** and download it.
4. Reload your browser.

### Manual

1. Download `bedtime-buddies-card.js` from the [latest release](https://github.com/kevindelange/bedtime-buddies-card/releases/latest).
2. Copy it to the `www` folder in your Home Assistant configuration folder.
3. Go to **Settings → Dashboards → ⋮ → Resources → Add resource**, enter the URL `/local/bedtime-buddies-card.js` and choose **JavaScript module**.

## Setup

Edit your dashboard, add a card and search for **Bedtime Buddies**. On the dashboard it is a slim button that opens the ritual:

<p align="center">
  <img src="https://raw.githubusercontent.com/kevindelange/bedtime-buddies-card/main/docs/images/card.png" alt="The dashboard card: Bedtime buddies, Time to say goodnight" width="422">
</p>

Everything can be set in the visual editor:

- **Dashboard card:** the title and subtitle on the card.
- **Good-night text:** your child's name and the two lines shown at the end.
- **An action for the 1st, 2nd and 3rd tap**, and **one when all three are done.** Each is a regular Home Assistant action, such as `light.turn_on`, `scene.turn_on` or `script.turn_on`. Leave one empty and that tap only plays in the scene.
- **Sound and vibration:** sound, lullaby, vibration, and whether the screen closes by itself.

### Slow fade to sleep

The editor's transition slider for lights stops at 5 minutes (300 seconds). For a longer fade, switch the card editor to the code editor and set `transition` in seconds yourself, for example `1800` for 30 minutes:

```yaml
on_complete:
  action: perform-action
  perform_action: light.turn_on
  target:
    entity_id: light.nightlight
  data:
    brightness_pct: 1
    transition: 1800
```

This only works for lights that support transitions.

### Several steps on one light

After the last tap, the card waits until the last `transition` of the other actions is over, plus a second, before it runs `on_complete`. So a light can go to 5% first and then fade to 1%, without the second command cutting off the first.

The card can only see a `transition` in the action itself. To be sure the steps follow each other, for example when a light has a default transition of its own, put them in one script and run that script as `on_complete`:

```yaml
alias: Night light fades to sleep
sequence:
  - action: light.turn_on
    target:
      entity_id: light.nightlight
    data:
      brightness_pct: 5
      transition: 2
  - delay:
      seconds: 4
  - action: light.turn_on
    target:
      entity_id: light.nightlight
    data:
      brightness_pct: 1
      transition: 300
mode: restart
```

Home Assistant runs a script to the end, even when the phone locks. In one of the `actions`, run a script as `script.night_light_fades` rather than with `script.turn_on`: then the card waits until the script is done before it runs `on_complete`.

### YAML

```yaml
type: custom:bedtime-buddies-card
child_name: Mila
actions:
  - action: perform-action
    perform_action: light.turn_off
    target:
      entity_id: light.ceiling
  - action: perform-action
    perform_action: light.turn_on
    target:
      entity_id: light.nightlight
    data:
      brightness_pct: 30
  - action: perform-action
    perform_action: light.turn_on
    target:
      entity_id: light.nightlight
    data:
      brightness_pct: 10
on_complete:
  action: perform-action
  perform_action: light.turn_on
  target:
    entity_id: light.nightlight
  data:
    brightness_pct: 1
    transition: 1800
```

| Option              | Default                 | Description                                                                                                           |
| ------------------- | ----------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `themes`            | `[stars]`               | Any of `stars`, `jungle` and `mountains`. With more than one, you pick one on open.                                   |
| `title`             | "Bedtime buddies"       | Title on the dashboard card.                                                                                          |
| `subtitle`          | "Time to say goodnight" | Subtitle on the dashboard card.                                                                                       |
| `child_name`        |                         | Your child's name, used in the good-night text.                                                                       |
| `goodnight_text`    | "Sleep tight, {name}"   | First line at the end. `{name}` becomes `child_name`. `""` leaves the line out.                                       |
| `goodnight_subtext` | The theme's own         | Second line at the end, such as "The stars are watching over you". `{name}` works here too. `""` leaves the line out. |
| `sound`             | `true`                  | Bells and lullaby.                                                                                                    |
| `lullaby`           | `true`                  | Lullaby at the end. Only plays when `sound` is on.                                                                    |
| `vibration`         | `true`                  | A short vibration per tap.                                                                                            |
| `auto_close`        | `0`                     | Minutes after the last tap before the screen closes by itself. `0` keeps it open.                                     |
| `actions`           |                         | Up to 3 actions: for the 1st, 2nd and 3rd tap. Use `null` to skip one.                                                |
| `on_complete`       |                         | Runs after the action of the last tap, once its transitions are over.                                                 |

Texts you do not set follow your Home Assistant language (English, Dutch, German, French, Spanish or Italian; other languages get English).

Actions use `perform-action`, the same format as the actions in Home Assistant's own cards. `confirmation` is ignored, because a child cannot confirm anything.

## Development

```bash
npm install
npm run dev     # the scene in your browser, with the choice of themes; add ?themes=jungle for one theme or ?lang=nl for Dutch
npm test
npm run build   # dist/bedtime-buddies-card.js
```

## Support

If the card makes bedtime a little easier in your home, you can buy me a coffee on [Ko-fi](https://ko-fi.com/kevindelange). Thank you!

## License

[MIT](LICENSE). The card brings along the [Nunito](https://github.com/googlefonts/nunito) font, under the [SIL Open Font License 1.1](src/styles/nunito/OFL.txt), so it looks the same on every phone and works offline.
