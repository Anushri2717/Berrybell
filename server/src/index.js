import 'dotenv/config';
import { createApp } from './app.js';
import { connectStore } from './store.js';

const PORT = Number(process.env.PORT) || 5050;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/berrybell';

if (!process.env.STAFF_PIN) console.warn('[staff] STAFF_PIN is not set: the /counter screen will be disabled');

await connectStore(MONGODB_URI);
createApp().listen(PORT, () => console.log(`[api] Berrybell Creamery listening on http://localhost:${PORT}`));
