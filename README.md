# TITANS Command Centre — NRL 2K26

A React/Vite dashboard starter for the DPSBE Titans robotics system.

## Run on your PC

1. Install Node.js (LTS).
2. Extract this ZIP.
3. Open the `titans-command-centre` folder in VS Code.
4. Open Terminal in VS Code and run:

```bash
npm install
npm run dev
```

5. Open the local URL printed by Vite (usually http://localhost:5173).

## What's included

- Dark industrial/aerospace dashboard design
- Responsive sidebar and overview layout
- Camera feed placeholder
- Radar sweep visual preview
- Sensor telemetry cards
- Sample distance history chart
- Event timeline
- Robot-control panel placeholder
- Pi / Mega / NRL connection status placeholders

## Important

This is a **front-end preview**, not a connected robot control system. Displayed sensor values and chart points are sample values. The camera, Raspberry Pi, Arduino Mega and NRL Hexa interfaces are not connected yet. Robot movement controls are intentionally disabled.

Next integration steps:
1. Define the Arduino Mega serial packet format.
2. Implement the Raspberry Pi serial reader.
3. Add a WebSocket telemetry endpoint.
4. Connect the dashboard to the Pi.
5. Add the Raspberry Pi camera stream.
6. Integrate robot commands through the supported NRL OpMode/control interface, retaining the existing NRL safety and stop behaviour.

Do not enable movement controls until the NRL interface and loss-of-connection stop behaviour have been tested safely.


## Raspberry Pi 5 live telemetry
See `raspberry_pi_bridge/README.md` for setup. The dashboard accepts newline-delimited JSON from the Arduino Mega via a Pi 5 WebSocket bridge. Configure the WebSocket URL under **Configuration**. This is read-only telemetry; camera streaming and NRL drive control are separate systems.


The AXON particle sculpture now runs as a persistent fixed background layer across all dashboard pages and lean-back mode; it does not remount when navigating between sections.


AXON aesthetic pass: the particle sculpture is a persistent viewport-fixed ambient background behind all UI, not a content panel or page-specific hero. The UI surfaces are translucent so the moving gold/pink/lavender particle form remains visible through the interface.


Visual update: enlarged the persistent AXON sculpture to span most of the viewport and made the sidebar/nav surfaces translucent so particles remain visible behind the left panel. Replaced the loading poster screen with animated matrix rain and a centered DPSBE_ / TITANS COMMAND CENTRE boot wordmark.
