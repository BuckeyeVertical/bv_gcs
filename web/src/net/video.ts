const TIMEOUT_MS = 4000;
const RETRY_MS = 1000;

/**
 * Draws the camera's pictures until stopped, calling onLive with whether they're coming.
 *
 * Each picture is asked for once the last has been drawn, so a slow link lowers the frame rate instead of making
 * the video late. None are asked for while the page is hidden, because the browser doesn't redraw it then.
 */
export async function playVideo(canvas: HTMLCanvasElement, stopped: AbortSignal, onLive: (live: boolean) => void) {
  while (!stopped.aborted) {
    await nextRedraw();
    const picture = await nextPicture();
    if (stopped.aborted) return;
    onLive(picture !== null);
    if (picture) draw(picture, canvas);
    else await sleep(RETRY_MS);
  }
}

/** Returns the camera's next picture, or null if it isn't sending any or the link is down. */
async function nextPicture(): Promise<ImageBitmap | null> {
  try {
    const response = await fetch('/camera.jpg', { signal: AbortSignal.timeout(TIMEOUT_MS) });
    return response.ok ? await createImageBitmap(await response.blob()) : null;
  } catch {
    return null;
  }
}

function draw(picture: ImageBitmap, canvas: HTMLCanvasElement) {
  if (canvas.width !== picture.width || canvas.height !== picture.height) {
    canvas.width = picture.width;
    canvas.height = picture.height;
  }
  canvas.getContext('2d')!.drawImage(picture, 0, 0);
  picture.close();
}

const nextRedraw = () => new Promise(requestAnimationFrame);

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
