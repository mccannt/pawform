# PawPrints

[Open PawPrints](https://mccannt.github.io/pawform/) to personalize a paw ornament and download a 3D model. Rotate the preview, choose a font or upload your own, and adjust the colors, lettering, decorations, thickness and hanging loop.

## Using the designer

The app runs in your browser. Settings stay on that device and browser when local storage is available. Uploaded fonts stay in memory for the session. For offline use, download [the standalone HTML file](https://github.com/mccannt/pawform/raw/refs/heads/main/docs/index.html) and open it in a modern browser.

## Printing

Open the 3MF as a project in Bambu Studio to keep filament assignments. Matching colors share a slot. Check the mapping to your spools before printing. The project uses Generic PLA, a 0.4 mm nozzle, the selected bed width and depth and 0.2 mm layers as starting settings. Select your actual printer, nozzle, plate, process and material before slicing.

The STL is a single solid. See the in-app print guide for manual color changes. Check small details in the sliced preview. Neither format includes G-code.

## Development

Use Node.js 22 and npm. Run `npm ci`, then `npm run build`. Open `docs/index.html` to preview the result. Run `npm test` on macOS or Linux to exercise the embedded fonts and model exports.

GitHub Pages serves the docs directory on main. Include the rebuilt HTML when committing changes. The HTML embeds the fonts, geometry engine and third-party license notices.

## Printer bed

Choose a preset or enter a custom width and depth in millimeters. The charcoal grid represents the nominal bed footprint. The edge tabs, markings and axis arrows are preview artwork only. The square view button shows the plate from above and **Reset view** restores the angled view at 100% zoom without changing the design or selected bed. The fit check includes the hanging loop and assumes the flat print orientation. Allow additional room in the slicer for excluded areas, brims and purge towers. Drag to rotate the bed and ornament together. Show bed starts on. Toggle it without changing the viewing angle or zoom. Use Close-up for lettering and Fit bed to return to the full bed scale. These controls only affect the preview. The 3MF stores the chosen footprint and centers the design. STL stores geometry only.
