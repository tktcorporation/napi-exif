use std::io::Cursor;

use napi::bindgen_prelude::*;
use napi_derive::napi;

/// A single EXIF field entry.
#[napi(object)]
pub struct ExifField {
    /// Tag name (e.g. "ImageWidth", "DateTime")
    pub tag: String,
    /// Tag number
    pub tag_number: u32,
    /// IFD number (0 = primary, 1 = thumbnail, etc.)
    pub ifd: u32,
    /// Human-readable display value
    pub value: String,
}

/// Parsed EXIF data from an image.
#[napi(object)]
pub struct ExifData {
    /// All EXIF fields found in the image
    pub fields: Vec<ExifField>,
}

/// Parse EXIF data from an image buffer (JPEG, TIFF, HEIF, PNG, WebP).
///
/// Returns an object containing all EXIF fields found in the image.
/// Throws an error if no EXIF data is found or the format is unsupported.
#[napi]
pub fn parse_exif(buf: Buffer) -> Result<ExifData> {
    let data: &[u8] = buf.as_ref();
    let reader = exif::Reader::new();
    let exif = reader
        .read_from_container(&mut Cursor::new(data))
        .map_err(|e| Error::from_reason(format!("Failed to parse EXIF: {e}")))?;

    let fields = exif
        .fields()
        .map(|field| ExifField {
            tag: format!("{}", field.tag),
            tag_number: field.tag.number() as u32,
            ifd: field.ifd_num.index() as u32,
            value: field.display_value().with_unit(&exif).to_string(),
        })
        .collect();

    Ok(ExifData { fields })
}

/// Get the value of a specific EXIF tag by name from an image buffer.
///
/// Returns the display value as a string, or null if the tag is not found.
#[napi]
pub fn get_exif_tag(buf: Buffer, tag_name: String) -> Result<Option<String>> {
    let data: &[u8] = buf.as_ref();
    let reader = exif::Reader::new();
    let exif = reader
        .read_from_container(&mut Cursor::new(data))
        .map_err(|e| Error::from_reason(format!("Failed to parse EXIF: {e}")))?;

    let result = exif.fields().find(|f| format!("{}", f.tag) == tag_name);

    Ok(result.map(|field| field.display_value().with_unit(&exif).to_string()))
}
