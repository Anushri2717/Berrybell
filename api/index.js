// Vercel serverless entry: the same Express API as `npm start`, without listen() or serving the client
// (Vercel serves client/dist itself). Requests reach it through the /api rewrite in vercel.json.
import { createApp } from '../server/src/app.js';
import { connectStore } from '../server/src/store.js';

process.env.TRUST_PROXY ??= '1';      // behind Vercel's proxy: rate limits see the real client IP

const app = createApp({ serveClient: false });
let ready;

export default async function handler(req, res) {
  // connect once per warm instance; without MONGODB_URI it falls back to memory (orders won't persist)
  ready ??= process.env.MONGODB_URI ? connectStore(process.env.MONGODB_URI) : Promise.resolve('memory');
  await ready;
  return app(req, res);
}
