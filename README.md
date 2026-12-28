# Pantograph

**A panel for Adobe Illustrator that scales artwork to 1/4, 1/10, 1/50 and so on, always measured from full size.**

![The Pantograph panel beside a wayfinding sign drawn at 1/10, 1/20, 1/50 and 1/100](docs/hero.png)

Illustrator's own Scale tool only knows the object in front of it. If a drawing is already at 1/4 and you need it at 1/10, typing 10% gives you 1/40. You have to work out that the answer is 40%.

Pantograph remembers. Each object carries its current scale, so 1/4 to 1/10 lands on 1/10 of the real thing.

The name comes from the jointed drawing tool that copies a drawing at another size.

## Use it

Select something, pick a scale, press the button.

![Three states of the panel: picking a scale, typing a real width of 12 ft, and the calculator](docs/panel.png)

| Field | What it takes |
|---|---|
| **Now at** | The scale the artwork is at today, like `1/4`. Or its real width with a unit, like `12 ft`, and the panel works out the scale. |
| **Scale to** | `1/10`, `1:48`, `0.3` or `25%`. The buttons fill in the common ones. |
| **Scale strokes** | On, stroke widths shrink with the artwork. Off, they stay as they are. |
| **Calculator** | `2400 / 4`, `3 ft + 4 in`, `3'2" + 10cm`. Lengths come back in your document's unit. |

The full size and the resulting size are both shown before you commit. Units: mm, cm, m, in, ft, yd, pt, px, pc.

### Good to know

- **Group things that belong together.** Each selected object scales around its own centre, so loose pieces shrink in place instead of moving closer.
- **New artwork counts as 1/1** until you say otherwise in **Now at**.
- **Resizing by hand isn't tracked.** If you drag a corner handle, correct **Now at** before the next scale.
- RGB and CMYK documents both work.

## Install

### Windows

1. Download [pantograph-windows.zip](https://github.com/UdayX/pantograph/releases/latest/download/pantograph-windows.zip).
2. Right-click it and choose **Extract All**.
3. In the extracted folder, double-click **install-windows.bat**. It doesn't need administrator rights. Windows may warn you because the file came from the internet and isn't signed.

### macOS

1. Download [pantograph-mac.zip](https://github.com/UdayX/pantograph/releases/latest/download/pantograph-mac.zip) and double-click it to unzip.
2. Open **Terminal**, type `sh` and a space, then drag **install.sh** from the unzipped folder into the window.
3. Press Return. If macOS asks, let Terminal access the folder.

### Then, on either

Restart Illustrator and open **Window > Extensions > Pantograph**.

> **What the installer changes.** It copies the panel into your user extensions folder. The panel isn't signed, so it also turns on Adobe's `PlayerDebugMode`, which lets every Adobe app on your computer load unsigned extensions, not only this one.

Built and tested on Illustrator 2027 (31.0) on macOS. The manifest allows version 25 and up, but older versions are untested.

On Windows, the installer is [tested automatically](.github/workflows/windows-installer.yml), but the panel itself hasn't been tried in Illustrator there yet. If something looks wrong, [open an issue](https://github.com/UdayX/pantograph/issues).

### Uninstall

**Windows:** paste `%APPDATA%\Adobe\CEP\extensions` into File Explorer's address bar and delete the `com.scaletool` folder. To turn `PlayerDebugMode` off as well, run this in Command Prompt:

```bat
for %v in (9 10 11 12 13) do reg delete HKCU\Software\Adobe\CSXS.%v /v PlayerDebugMode /f
```

**macOS:**

```bash
rm -rf "$HOME/Library/Application Support/Adobe/CEP/extensions/com.scaletool"
for v in 9 10 11 12 13; do defaults delete com.adobe.CSXS.$v PlayerDebugMode; done
```

Leave `PlayerDebugMode` on if you use other unsigned extensions.

## How it works

The scale is stored in a hidden tag on the object, `scaleRatio`, which is saved in the `.ai` file and copied when you duplicate. Scaling is then one line: `target / current`.

| File | Job |
|---|---|
| `extension/index.html` | The panel. Plain HTML, no dependencies. |
| `extension/host.jsx` | Runs inside Illustrator: reads the selection, resizes, writes the tag. |
| `extension/scale-math.js` | Scales, units and the calculator. |
| `extension/CSXS/manifest.xml` | Tells Illustrator the panel exists. |

The panel does nothing while idle. It re-reads your selection when the pointer comes back to it.

Check the maths:

```bash
node extension/scale-math.js
```

## License

[MIT](LICENSE)
