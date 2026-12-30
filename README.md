# Party View for Home Assistant

A full-screen party page for wall tablets, driven by [Music Assistant](https://music-assistant.io/). It shows the queue as a carousel, takes its colours from the current cover and displays a QR code so guests can request songs from their phones.

![Party View with demo songs](docs/screenshot.png)

**[Try the click demo](https://shogun160.github.io/ha-party-view/)** in your browser. It uses made-up songs and is not connected to anything.

One file, no build step, no other dashboard cards required. The songs, covers and QR code in the screenshot come from the built-in demo.

## Features

- **Queue carousel:** swipe through the queue. After 15 seconds without a touch it returns to the current song.
- **Tap a song** to play it now, play it next or remove it.
- **Boost:** "Play next" puts a song behind the ones already boosted and marks it with a bolt.
- **Guest requests:** the QR code comes straight from Music Assistant. Requested songs carry a sticker.
- **Colours from the cover:** background, buttons and progress bar follow the current song.
- **Player controls:** previous, pause, next, volume, favorite, and switching speakers together with the queue.
- **End party** needs a long press, so nobody ends it by accident. It only leaves the page, the music keeps playing.

## Requirements

- Home Assistant with the [Music Assistant integration](https://www.home-assistant.io/integrations/music_assistant/)
- [Music Assistant Queue Actions](https://github.com/droans/mass_queue) (`mass_queue`), available in HACS. The card uses it to read and change the queue and to load covers.
- For the QR code: party mode with guest access enabled in Music Assistant

## Installation

1. Copy `party-view.js` to `/config/www/party-view.js`.
2. Go to **Settings → Dashboards → ⋮ → Resources** and add `/local/party-view.js` as a **JavaScript module**.
3. Add a view of the type **Panel (single card)** to your dashboard and put this card in it:

```yaml
type: custom:party-view
back: /lovelace/0
players:
  - entity: media_player.kitchen
    name: Kitchen
  - entity: media_player.living_room
    name: Living room
```

Use the `media_player` entities created by the **Music Assistant** integration, not those of the speaker's own integration.

After replacing the file with a newer version, change the resource to `/local/party-view.js?v=2` (and so on), otherwise the browser may keep the old one.

### Try it without Music Assistant

```yaml
type: custom:party-view
demo: true
players:
  - entity: media_player.kitchen
    name: Kitchen
```

The demo plays made-up songs and controls nothing. Tap the QR code to simulate a guest.

## Options

| Option | Default | Description |
|---|---|---|
| `players` | required | List of Music Assistant players, each with `entity` and an optional `name` |
| `back` | previous page | Path that opens when the party ends, for example `/lovelace/0` |
| `image` | none | Picture below the QR code, for example `/local/floorplan.png`. A tap on it also goes back |
| `language` | `en` | `en` or `de`. Reload the page after changing it |
| `config_entry_id` | none | ID of the `mass_queue` entry. Normally not needed |
| `demo` | `false` | Use made-up songs |

## Good to know

- The page is designed for 1280 × 800, for example a Fire HD 10, and scales to other sizes in landscape.
- If no player is playing, the card picks a paused one, then the first one available.
- Without party mode in Music Assistant there is no QR code. Everything else still works.
- No QR code appears although party mode is on: the card asks every 5 seconds, and every 30 seconds after two minutes without an answer.
- "Music Assistant is not available" means that all listed players are unavailable in Home Assistant.

## Upgrading from the first version

The old version was a YAML view made of several HACS cards, with a Python script and an automation for the QR code. None of that is needed any more. You can remove the old view, the `party_qr.py` script, its `shell_command`, the automation and `/config/party_qr_token.txt`, and revoke the token in Music Assistant.

## License

[MIT](LICENSE)
