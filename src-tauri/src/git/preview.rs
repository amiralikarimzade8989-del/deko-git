use super::{error, Result};
use base64::{engine::general_purpose::STANDARD, Engine};
use std::{fs::File, io::Read, path::Path};

pub fn image(path: &Path) -> Result<Option<String>> {
    let Some(extension) = path.extension().and_then(|ext| ext.to_str()) else {
        return Ok(None);
    };
    if !matches!(
        extension.to_ascii_lowercase().as_str(),
        "png" | "jpg" | "jpeg" | "gif" | "webp"
    ) || !path.is_file()
    {
        return Ok(None);
    }
    let mut data = Vec::new();
    File::open(path)
        .and_then(|file| file.take(2 * 1024 * 1024 + 1).read_to_end(&mut data))
        .map_err(|e| error("preview", e.to_string()))?;
    if data.len() > 2 * 1024 * 1024 {
        return Ok(None);
    }
    let media = if data.starts_with(b"\x89PNG\r\n\x1a\n") {
        "png"
    } else if data.starts_with(&[0xff, 0xd8, 0xff]) {
        "jpeg"
    } else if data.starts_with(b"GIF87a") || data.starts_with(b"GIF89a") {
        "gif"
    } else if data.starts_with(b"RIFF") && data.get(8..12) == Some(b"WEBP") {
        "webp"
    } else {
        return Ok(None);
    };
    Ok(Some(format!(
        "data:image/{media};base64,{}",
        STANDARD.encode(data)
    )))
}
