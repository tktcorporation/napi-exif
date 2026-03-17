# napi-exif

Node.js 向けの高速な EXIF パーサー。Rust 製の [exif-rs](https://github.com/kamadak/exif-rs) を [napi-rs](https://napi.rs) でバインディングし、ネイティブレベルのパフォーマンスで EXIF メタデータを読み取ります。

## 特徴

- **高速** - Rust のネイティブコードで EXIF を解析。純粋な JS 実装より大幅に高速
- **型安全** - TypeScript の型定義を同梱（`index.d.ts` は自動生成）
- **幅広いフォーマット対応** - JPEG, TIFF, HEIF (HEIC/AVIF), PNG, WebP をサポート
- **ゼロコピー** - `Buffer` をそのまま Rust 側に渡すため、余分なメモリコピーが発生しない

## 必要環境

- Node.js >= 16
- ソースからビルドする場合: Rust toolchain (rustc 1.65+), npm

## インストール

```bash
npm install napi-exif
```

## 使い方

### すべての EXIF フィールドを取得

```js
import { readFileSync } from "fs";
import { parseExif } from "napi-exif";

const buf = readFileSync("photo.jpg");
const exif = parseExif(buf);

for (const field of exif.fields) {
  console.log(`${field.tag}: ${field.value}`);
}
// ImageWidth: 4032 pixels
// ImageLength: 3024 pixels
// Make: Apple
// Model: iPhone 15 Pro
// DateTime: 2024-12-25 10:30:00
// ...
```

### 特定のタグだけを取得

```js
import { readFileSync } from "fs";
import { getExifTag } from "napi-exif";

const buf = readFileSync("photo.jpg");

const make = getExifTag(buf, "Make");
console.log(make); // "Apple"

const dateTime = getExifTag(buf, "DateTime");
console.log(dateTime); // "2024-12-25 10:30:00"

// 存在しないタグは null を返す
const missing = getExifTag(buf, "NonExistentTag");
console.log(missing); // null
```

### エラーハンドリング

```js
import { parseExif } from "napi-exif";

try {
  parseExif(Buffer.from("not an image"));
} catch (e) {
  console.error(e.message); // "Failed to parse EXIF: Unknown image format"
}
```

## API リファレンス

### `parseExif(buf: Buffer): ExifData`

画像バッファからすべての EXIF フィールドを解析して返します。

- **引数**: `buf` - 画像ファイルの `Buffer`
- **戻り値**: `ExifData` オブジェクト
- **例外**: EXIF データが見つからない場合、またはフォーマットが非対応の場合にエラーをスロー

### `getExifTag(buf: Buffer, tagName: string): string | null`

画像バッファから指定したタグ名の値を取得します。

- **引数**:
  - `buf` - 画像ファイルの `Buffer`
  - `tagName` - EXIF タグ名（例: `"Make"`, `"Model"`, `"DateTime"`）
- **戻り値**: タグの値（文字列）、タグが存在しない場合は `null`
- **例外**: EXIF データの解析に失敗した場合にエラーをスロー

### 型定義

```typescript
interface ExifData {
  /** 画像に含まれるすべての EXIF フィールド */
  fields: ExifField[];
}

interface ExifField {
  /** タグ名 (例: "ImageWidth", "DateTime", "Make") */
  tag: string;
  /** タグ番号 (例: ImageWidth = 0x100) */
  tagNumber: number;
  /** IFD 番号 (0 = 主画像, 1 = サムネイル) */
  ifd: number;
  /** 人間が読める形式の値 (単位付き) */
  value: string;
}
```

### よく使うタグ名一覧

| タグ名 | 説明 | 値の例 |
|--------|------|--------|
| `ImageWidth` | 画像の幅 | `"4032 pixels"` |
| `ImageLength` | 画像の高さ | `"3024 pixels"` |
| `Make` | カメラメーカー | `"Apple"` |
| `Model` | カメラモデル | `"iPhone 15 Pro"` |
| `DateTime` | 撮影日時 | `"2024-12-25 10:30:00"` |
| `DateTimeOriginal` | オリジナル撮影日時 | `"2024-12-25 10:30:00"` |
| `ExposureTime` | 露出時間 | `"1/120 s"` |
| `FNumber` | F値 | `"f/1.8"` |
| `ISOSpeedRatings` | ISO 感度 | `"100"` |
| `FocalLength` | 焦点距離 | `"6.86 mm"` |
| `GPSLatitude` | GPS 緯度 | `"35 deg 41 min 22.2 sec"` |
| `GPSLongitude` | GPS 経度 | `"139 deg 41 min 30.1 sec"` |
| `Orientation` | 画像の向き | `"row 0 at top and column 0 at left"` |
| `Software` | ソフトウェア | `"17.1.2"` |

## ソースからビルド

### 前提条件

- [Rust](https://rustup.rs/) (1.65 以上)
- [Node.js](https://nodejs.org/) (16 以上)
- npm

### 手順

```bash
# 依存パッケージのインストール
npm install

# リリースビルド
npm run build

# デバッグビルド
npm run build:debug

# テスト実行
npm test
```

ビルドすると以下のファイルが自動生成されます:

| ファイル | 説明 |
|----------|------|
| `index.js` | ネイティブアドオンのローダー |
| `index.d.ts` | TypeScript 型定義 |
| `napi-exif.*.node` | プラットフォーム固有のネイティブバイナリ |

## 技術スタック

| コンポーネント | ライブラリ | バージョン |
|------------|-----------|-----------|
| EXIF パーサー | [kamadak-exif](https://crates.io/crates/kamadak-exif) | 0.6 |
| Node.js バインディング | [napi-rs](https://napi.rs) | 3 |
| ビルドツール | [@napi-rs/cli](https://www.npmjs.com/package/@napi-rs/cli) | 3 |

## ライセンス

MIT
