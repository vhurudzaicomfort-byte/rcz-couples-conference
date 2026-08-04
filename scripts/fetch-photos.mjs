/**
 * Downloads and optimises the site's photography into /public/images.
 *
 * Every photo is royalty-free and stored locally so the site makes no
 * third-party image requests at runtime. Subjects are Black African couples
 * and congregations, reflecting the church the conference serves.
 *
 * Sources:
 *  - Pexels (pexels.com/license): free for commercial use, no attribution
 *    required. Referenced by numeric photo id.
 *  - Wikimedia Commons: the Great Zimbabwe monument photo is CC BY-SA 2.0
 *    and DOES require attribution — see CREDITS below and the credit line
 *    rendered in components/landing/venue.tsx.
 *
 * Run: node scripts/fetch-photos.mjs
 */
import sharp from "sharp";
import fs from "fs";
import path from "path";

const UA = { "user-agent": "rcz-couples-conference/1.0 (+https://rcz-couples-conference.vercel.app)" };

const pexels = (id) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1800`;

/**
 * Great Zimbabwe Hill Complex — Andrew Moore, CC BY-SA 2.0, via Wikimedia Commons.
 * Commons only serves a fixed set of thumbnail widths; 1920 is one of them
 * (1600 returns a 400).
 */
const GREAT_ZIMBABWE =
  "https://upload.wikimedia.org/wikipedia/commons/thumb/d/df/The_Great_Zimbabwe_Hill_Complex.jpg/1920px-The_Great_Zimbabwe_Hill_Complex.jpg";

/**
 * `pos` overrides the crop anchor. sharp's `attention` strategy follows visual
 * saliency, which on these photos drifts to clothing and backgrounds and
 * decapitates people — fatal for a 48px circular avatar. Anchor faces
 * explicitly instead: "top" for portraits where the heads sit high, "centre"
 * for wide shots where the couple straddles the middle.
 */
const JOBS = [
  // Testimonial avatars — rendered at 48px, square, so 400px covers retina.
  { out: "testimonials/farai-nyasha.webp", url: pexels(38847300), w: 400, h: 400, pos: "top" },
  { out: "testimonials/peter-chiedza.webp", url: pexels(38686548), w: 400, h: 400, pos: "centre" },
  { out: "testimonials/blessing-ropafadzo.webp", url: pexels(33737505), w: 400, h: 400 },

  // Venue gallery — square tiles at roughly 20vw.
  { out: "gallery/couple-hands.webp", url: pexels(29083283), w: 700, h: 700 },
  { out: "gallery/congregation.webp", url: pexels(35388509), w: 700, h: 700 },
  { out: "gallery/great-zimbabwe.webp", url: GREAT_ZIMBABWE, w: 700, h: 700 },
  { out: "gallery/worship.webp", url: pexels(34170759), w: 700, h: 700 },

  // Dashboard bookings — wide accommodation photo.
  { out: "lodge.webp", url: pexels(37790193), w: 1200, h: 800 },
];

for (const job of JOBS) {
  const res = await fetch(job.url, { headers: UA });
  if (!res.ok) {
    console.error("FAILED", res.status, job.out);
    continue;
  }
  const buf = Buffer.from(await res.arrayBuffer());
  const dest = path.join("public/images", job.out);
  fs.mkdirSync(path.dirname(dest), { recursive: true });

  await sharp(buf)
    .resize(job.w, job.h, { fit: "cover", position: job.pos ?? sharp.strategy.attention })
    .webp({ quality: 74 })
    .toFile(dest);

  console.log(job.out, Math.round(fs.statSync(dest).size / 1024) + "KB");
}
