# bv_gcs

The dashboard the operator watches a flight on: the video, the mission's progress, and each target to approve or reject.
[bv_autonomy](https://github.com/BuckeyeVertical/bv_autonomy) serves it from inside the mission, on the drone or on the
ground (`bv_autonomy/components/gcs/bv_gcs.py`). The page itself runs in the browser.

## Build

bv_autonomy serves the built page, so build it again after any change. From `web/`:

```bash
npm ci
```

```bash
npm run build
```

## Develop

Start a mission, then from `web/`:

```bash
npm run dev
```

Open the address it prints. The page updates as you edit it, using the mission on this computer. For a mission on another
one, name it: `GCS_TARGET=http://<ip>:8765 npm run dev`.

## How it works

In `web/src/`:

- `net/client.ts` stays connected to the server, which sends everything the page shows five times a second. Each message
  replaces the last one, so nothing from an earlier flight is ever left over.
- `net/types.ts` describes that message.
- `net/video.ts` asks for the camera's pictures one at a time. A slow radio lowers the frame rate instead of making the video
  late. The server also limits the rate when the mission runs on the drone.
- `store/useGcsStore.ts` holds the last message for the components to read.
- `components/` has one file for each thing on the page.

A button doesn't look pressed until the server says the mission heard it, and a question stays until the server says it's
answered. If the link drops, the question is hidden, because the mission may have moved on.

It uses nothing from the internet, which the ground computer can't reach during a flight.

## Adding to it

To show something new, report it from the mission by name:

```python
self.gcs.report("battery", self.drone.battery())
```

Then add `battery?: number` to `ServerState` in `net/types.ts` and make a component that reads it:

```tsx
const battery = useGcsStore((s) => s.state?.battery);
```

To add a button, have it call `press('skip_target')`, and use the signal with that name in the mission. The button reads as
pressed until the mission clears it:

```python
self.gcs.signal("skip_target")
```

## The old ROS 2 package

bv_core used a ROS 2 package that was here to serve an older version of the page. Commit `d83edf7` has both.
