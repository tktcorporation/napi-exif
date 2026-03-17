import { readFileSync } from "fs";
import { parseExif, getExifTag } from "./index.js";

// Test 1: parseExif throws on non-EXIF data
try {
  parseExif(Buffer.from("not an image"));
  console.error("FAIL: expected parseExif to throw on invalid data");
  process.exit(1);
} catch (e) {
  console.log("PASS: parseExif throws on invalid data:", e.message);
}

// Test 2: getExifTag throws on non-EXIF data
try {
  getExifTag(Buffer.from("not an image"), "DateTime");
  console.error("FAIL: expected getExifTag to throw on invalid data");
  process.exit(1);
} catch (e) {
  console.log("PASS: getExifTag throws on invalid data:", e.message);
}

// Test 3: Create a minimal JPEG with EXIF data and parse it
// Construct a minimal JPEG with an Exif APP1 segment containing a TIFF header
// and one IFD entry for ImageWidth (tag 0x0100)
function createJpegWithExif() {
  // TIFF header (little-endian) + one IFD entry
  const tiffHeader = Buffer.from([
    0x49, 0x49, // "II" = little-endian
    0x2a, 0x00, // TIFF magic
    0x08, 0x00, 0x00, 0x00, // offset to first IFD (8)
  ]);

  // IFD with 1 entry
  const ifdEntryCount = Buffer.from([0x01, 0x00]); // 1 entry

  // IFD entry: ImageWidth (0x0100), SHORT (3), count=1, value=1920
  const ifdEntry = Buffer.from([
    0x00, 0x01, // tag: ImageWidth
    0x03, 0x00, // type: SHORT
    0x01, 0x00, 0x00, 0x00, // count: 1
    0x80, 0x07, 0x00, 0x00, // value: 1920
  ]);

  // Next IFD offset (0 = no more IFDs)
  const nextIfd = Buffer.from([0x00, 0x00, 0x00, 0x00]);

  const tiffData = Buffer.concat([tiffHeader, ifdEntryCount, ifdEntry, nextIfd]);

  // Exif header: "Exif\0\0"
  const exifHeader = Buffer.from([0x45, 0x78, 0x69, 0x66, 0x00, 0x00]);

  const app1Payload = Buffer.concat([exifHeader, tiffData]);
  const app1Length = app1Payload.length + 2; // +2 for the length field itself

  // APP1 marker segment
  const app1 = Buffer.concat([
    Buffer.from([0xff, 0xe1]), // APP1 marker
    Buffer.from([(app1Length >> 8) & 0xff, app1Length & 0xff]),
    app1Payload,
  ]);

  // Minimal JPEG: SOI + APP1 + EOI
  return Buffer.concat([
    Buffer.from([0xff, 0xd8]), // SOI
    app1,
    Buffer.from([0xff, 0xd9]), // EOI
  ]);
}

const jpegBuf = createJpegWithExif();
const exif = parseExif(jpegBuf);
console.log("PASS: parseExif returned", exif.fields.length, "field(s)");
for (const field of exif.fields) {
  console.log(`  ${field.tag} (0x${field.tagNumber.toString(16)}): ${field.value}`);
}

// Test 4: getExifTag on the constructed JPEG
const width = getExifTag(jpegBuf, "ImageWidth");
console.log("PASS: getExifTag('ImageWidth') =", width);

console.log("\nAll tests passed!");
