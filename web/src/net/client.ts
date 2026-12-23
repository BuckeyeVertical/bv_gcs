import { useGcsStore } from '../store/useGcsStore';
import type { ServerState } from './types';

const RECONNECT_MS = 1000;
/** The server sends its state five times a second, so after this long without one the link is down. */
const SILENCE_MS = 3000;

let socket: WebSocket;

/** Keeps the store up to date with the server, connecting again whenever the link drops. */
export function connect() {
  const ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`);
  let silence = setTimeout(lost, SILENCE_MS);

  function lost() {
    clearTimeout(silence);
    ws.onmessage = ws.onclose = null;
    ws.close();
    useGcsStore.setState({ connected: false });
    setTimeout(connect, RECONNECT_MS);
  }

  ws.onclose = lost;
  ws.onmessage = (event) => {
    clearTimeout(silence);
    silence = setTimeout(lost, SILENCE_MS);
    useGcsStore.setState({ connected: true, state: JSON.parse(event.data) as ServerState });
  };
  socket = ws;
}

/** Tells the mission the operator pressed a button. It only looks pressed once the server says it is. */
export function press(button: string) {
  socket.send(JSON.stringify({ type: 'press', button }));
}

/** Answers the question with this id. The server ignores it if that question isn't being asked any more. */
export function answer(question: string, approved: boolean) {
  socket.send(JSON.stringify({ type: 'answer', question, approved }));
}
