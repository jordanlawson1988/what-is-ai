import { json, handle, route } from './_lib/http.js';
import { limit } from './_lib/rate.js';
import { streamAddress } from './_lib/realtime.js';

// Over the limit the page falls back to polling, so this is not an error.
export const GET = handle(async (request, { v }) => {
  if (await limit('stream', v)) return json({ enabled: false });
  return json(await streamAddress());
});

export default route({ GET });
