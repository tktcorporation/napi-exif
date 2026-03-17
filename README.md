# napi-exif

Node.js EXIF reader powered by [exif-rs](https://github.com/kamadak/exif-rs) via [napi-rs](https://napi.rs).

Supports JPEG, TIFF, HEIF (HEIC/AVIF), PNG, and WebP.

## Install

```bash
npm install napi-exif
```

## Usage

```js
import { readFileSync } from "fs";
import { parseExif, getExifTag } from "napi-exif";

const buf = readFileSync("photo.jpg");

// Parse all EXIF fields
const exif = parseExif(buf);
for (const field of exif.fields) {
  console.log(`${field.tag}: ${field.value}`);
}

// Get a specific tag
const dateTime = getExifTag(buf, "DateTime");
console.log("DateTime:", dateTime);
```

## API

### `parseExif(buf: Buffer): ExifData`

Parse all EXIF fields from an image buffer.

Returns an `ExifData` object:

```ts
interface ExifData {
  fields: ExifField[];
}

interface ExifField {
  tag: string;       // Tag name (e.g. "ImageWidth", "DateTime")
  tagNumber: number; // Tag number
  ifd: number;       // IFD number (0 = primary, 1 = thumbnail)
  value: string;     // Human-readable display value
}
```

### `getExifTag(buf: Buffer, tagName: string): string | null`

Get the value of a specific EXIF tag by name. Returns `null` if the tag is not found.

## Build from source

```bash
npm install
npm run build
```
