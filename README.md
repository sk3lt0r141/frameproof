# Frameproof

Find out whether a screen share arrives at the right shape. Frameproof generates a marked image for the sender and checks a screenshot from the receiver. It reports the visible area, margins in pixels, and aspect ratio error.

For example, 3440 × 1440 scaled to 2580 × 1080 keeps its shape. A 5120 × 1440 image squeezed into 1920 × 1080 is 50% narrower than expected. If the same image arrives as 1920 × 540 inside a 1920 × 1080 video, expect 270 pixels of padding above and below.

## Try it offline

1. Download and extract the source. Open `index.html` in a modern desktop browser. Keep both JavaScript files beside it. No installation or account is needed.
2. Select **Try a padded sample** to see how the report works.
3. On the sender, choose the source resolution. Show the pattern fullscreen on a matching display or save the PNG for a test pipeline. Check all four colored strips touch the edges before sharing.
4. On the receiver, hide controls and take a screenshot. Crop out the app interface but retain borders within the video. Open Frameproof, select the sender's preset and load or paste the image.
5. Compare the measurements with the expected result. A JSON report can be saved for a bug report. Check it before sharing.

The presets cover ultrawide, 32:9, standard widescreen and portrait displays. If fullscreen is unavailable, use the PNG in a picture viewer.

## Interpreting the results

The detector samples 15 positions along each edge and looks for a continuous strip of matching color. Nine positions must agree. The software allows small color changes and ignores margins of at most two pixels. The aspect error is the measured width-to-height ratio divided by the source ratio, minus one, expressed as a percentage. The distortion tolerance is the larger of 1% and the estimated effect of rounding each dimension by one pixel.

- **Shape preserved** means all markers were detected within tolerance. It does not establish native resolution, legibility or frame rate.
- **Padding** means space surrounds the pattern. Compare a captured source frame with a receiver screenshot to help isolate where padding appeared.
- **Distortion** means the measured shape differs from the selected source. Verify the preset before investigating a resizer.
- **Edges missing** is inconclusive. Cropping, player controls, severe compression or a different image can obscure a strip.

Use only Frameproof patterns. Small crops that leave part of a strip intact can go undetected. Asymmetric layouts, extreme padding, transparency and color changes can confuse the detector. It cannot tell whether borders were added by capture, encoding or the player.

## Privacy

The app processes screenshots in memory without a server, remote scripts, persistent storage or analytics. It does not request screen capture or clipboard read permission. Pasting is user initiated. Exported JSON contains dimensions, analysis settings implicit in the version, results and a sample flag. No image bytes, file names or account details are exported. Images can contain private information. Use synthetic test cases when filing issues.

## Development

Use Node.js 20 or newer. No package installation is required.

- Run `node --test` from this directory for the geometry tests.
- Run `node build.js` to make a single portable `Frameproof.html` with both scripts embedded.
- For a manual check, export a PNG, reload it with the same preset and expect zero margins. Then select another aspect ratio, reload the same file and expect distortion.

When reporting a bug, include the preset, browser, expected geometry, actual measurements and steps to reproduce using a synthetic frame. For changes to the detector, add a regression case under `test/` and describe the tradeoffs for existing cases.

## License

MIT. See [LICENSE](LICENSE).
