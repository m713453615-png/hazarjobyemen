export interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  modifiedTime?: string;
}

/**
 * Lists importable text, markdown, or Google Doc files from the user's Google Drive.
 */
export async function listDriveFiles(accessToken: string): Promise<DriveFile[]> {
  const q = encodeURIComponent(
    "trashed = false and (mimeType = 'text/plain' or mimeType = 'text/markdown' or mimeType = 'application/vnd.google-apps.document')"
  );
  
  const response = await fetch(
    `https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id, name, mimeType, size, modifiedTime)&pageSize=30&orderBy=modifiedTime desc`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error?.message || 'Failed to list files from Google Drive');
  }

  const data = await response.json();
  return data.files || [];
}

/**
 * Downloads the text content of a Google Drive file.
 * Handles both regular text/markdown files and Google Docs (by exporting to plain text).
 */
export async function downloadFileText(accessToken: string, fileId: string, mimeType: string): Promise<string> {
  let url = `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`;
  
  // Google Docs cannot be downloaded directly via alt=media, they must be exported!
  if (mimeType === 'application/vnd.google-apps.document') {
    url = `https://www.googleapis.com/drive/v3/files/${fileId}/export?mimeType=text/plain`;
  }

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to download file content (Status: ${response.status})`);
  }

  return await response.text();
}

/**
 * Uploads a text/markdown file or JSON backup to Google Drive using a standard multipart upload.
 */
export async function uploadTextFile(
  accessToken: string,
  filename: string,
  mimeType: string,
  content: string
): Promise<DriveFile> {
  const boundary = 'hazar_drive_boundary';
  const delimiter = `\r\n--${boundary}\r\n`;
  const close_delim = `\r\n--${boundary}--`;

  const metadata = {
    name: filename,
    mimeType: mimeType,
  };

  const multipartRequestBody =
    delimiter +
    'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
    JSON.stringify(metadata) +
    delimiter +
    `Content-Type: ${mimeType}; charset=UTF-8\r\n\r\n` +
    content +
    close_delim;

  const response = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': `multipart/related; boundary=${boundary}`,
    },
    body: multipartRequestBody,
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('File upload failed:', errorText);
    throw new Error('Failed to upload file to Google Drive');
  }

  return await response.json();
}
