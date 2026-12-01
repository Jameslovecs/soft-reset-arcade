import { waterHint } from "./mechanics.js";
self.onmessage = (e) => self.postMessage(waterHint(e.data));
