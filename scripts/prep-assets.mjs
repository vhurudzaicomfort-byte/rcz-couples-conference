import sharp from "sharp";
import fs from "fs";

const dl = "C:/Users/Stopover Gardens/Downloads";
const hero = dl + "/_hero_couple.png";
const sealPng = dl + "/SHILOH HOUSE-RCZ LOGO/RCI-Logo_Color.png";

await sharp(hero).resize(2000, null, { withoutEnlargement: true }).webp({ quality: 74 }).toFile("public/images/hero-couple.webp");
await sharp(hero).resize(1400, null, { withoutEnlargement: true }).jpeg({ quality: 78, mozjpeg: true }).toFile("public/images/hero-couple.jpg");
console.log("hero webp KB:", Math.round(fs.statSync("public/images/hero-couple.webp").size / 1024));

await sharp(sealPng).resize(400, 400, { fit: "contain", background: { r: 255, g: 255, b: 255, alpha: 0 } }).png().toFile("public/brand/seal.png");
await sharp(sealPng).resize(512, 512, { fit: "contain", background: { r: 255, g: 255, b: 255, alpha: 0 } }).png().toFile("public/brand/seal-512.png");
await sharp(sealPng).resize(180, 180, { fit: "contain", background: { r: 255, g: 255, b: 255, alpha: 0 } }).png().toFile("public/apple-icon.png");
await sharp(sealPng).resize(32, 32, { fit: "contain", background: { r: 255, g: 255, b: 255, alpha: 0 } }).png().toFile("public/icon.png");
console.log("seal + icons done");
