# PawPrints

[Open PawPrints](https://mccannt.github.io/pawform/) to personalize a paw ornament and download a 3D model. Rotate the preview, choose a font or upload your own, and adjust the colors, lettering, decorations, thickness and hanging loop.

## Using the designer

The app runs in your browser. Settings stay on that device and browser when local storage is available. Uploaded fonts stay in memory for the session. For offline use, download [the standalone HTML file](https://github.com/mccannt/pawform/raw/refs/heads/main/docs/index.html) and open it in a modern browser.

## Printing

For automatic colors, select **Bambu project · Keep design colors** and choose your installed printer, nozzle and system process. Open the 3MF as a project in Bambu Studio. Shared colors use one slot. The file references system profiles and PLA Basic without embedding custom preset files. Opening a project can switch the active profiles. Check the printer, material and spool assignments before slicing.

For an existing plate, choose **Model only · Match colors manually** or **Model only · Use existing slots**. Neither model-only file contains project settings. The second uses the colors already assigned to the numbered filaments in Studio. The designer remembers the export mode and system profile choices per bed in this browser.

The STL is a single solid. See the in-app print guide for manual color changes. Check small details in the sliced preview. Neither format includes G-code.

## Development

Use Node.js 22 and npm. Run `npm ci`, then `npm run build`. Open `docs/index.html` to preview the result. Run `npm test` on macOS or Linux to exercise the embedded fonts and model exports.

GitHub Pages serves the docs directory on main. Include the rebuilt HTML when committing changes. The HTML embeds the fonts, geometry engine and third-party license notices.

## Printer bed

Choose a preset or enter a custom width and depth in millimeters. The charcoal grid represents the nominal bed footprint. The edge tabs, markings and axis arrows are preview artwork only. **Top view** shows the plate from above and **Reset view** restores the angled view at 100% zoom without changing the design or selected bed. The fit check includes the hanging loop and assumes the flat print orientation. Allow additional room in the slicer for excluded areas, brims and purge towers. Drag to rotate the bed and ornament together. Show bed starts on. Toggle it without changing the viewing angle or zoom. Use Close-up for lettering and Fit bed to return to the full bed scale. These controls only affect the preview. The Bambu project centers the design on the selected system printer’s bed. A custom preview bed does not override the printer profile. STL stores geometry only.
