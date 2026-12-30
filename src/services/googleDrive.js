const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const API_KEY = import.meta.env.VITE_GOOGLE_API_KEY;
const ROOT_FOLDER_NAME =
  import.meta.env.VITE_DRIVE_ROOT_FOLDER_NAME || 'VISION ACADEMY';

// Using the full drive scope so you can read/manage pre-existing folders
// (C PROGRAMMING, C++, JAVA, PYTHON) created directly in Google Drive.
const SCOPES = 'https://www.googleapis.com/auth/drive';
const STUDENT_SCOPES = 'openid email profile';
const DRIVE_API = 'https://www.googleapis.com/drive/v3';
const UPLOAD_API = 'https://www.googleapis.com/upload/drive/v3';

let accessToken = null;
let tokenClient = null;

function initTokenClient(onSuccess, onError) {
  if (!window.google?.accounts?.oauth2) {
    onError?.(
      new Error('Google Identity Services script failed to load. Check index.html.')
    );
    return null;
  }
  if (!CLIENT_ID || CLIENT_ID === 'your-client-id-will-go-here') {
    onError?.(
      new Error(
        'VITE_GOOGLE_CLIENT_ID is missing. Check your .env file and restart npm run dev.'
      )
    );
    return null;
  }
  tokenClient = window.google.accounts.oauth2.initTokenClient({
    client_id: CLIENT_ID,
    scope: SCOPES,
    callback: (response) => {
      if (response.error) {
        onError?.(new Error(response.error_description || response.error));
        return;
      }
      accessToken = response.access_token;
      onSuccess?.(accessToken);
    },
  });
  return tokenClient;
}

export function signInWithGoogle() {
  return new Promise((resolve, reject) => {
    const client = initTokenClient(resolve, reject);
    if (client) {
      client.requestAccessToken({ prompt: 'consent' });
    }
  });
}

export function signOutGoogle() {
  if (accessToken && window.google?.accounts?.oauth2) {
    window.google.accounts.oauth2.revoke(accessToken);
  }
  accessToken = null;
}

export function signInStudent() {
  return new Promise((resolve, reject) => {
    if (!window.google?.accounts?.oauth2) {
      reject(new Error('Google Identity Services script failed to load. Check index.html.'));
      return;
    }
    if (!CLIENT_ID) {
      reject(new Error('VITE_GOOGLE_CLIENT_ID is missing. Check your .env file.'));
      return;
    }
    const client = window.google.accounts.oauth2.initTokenClient({
      client_id: CLIENT_ID,
      scope: STUDENT_SCOPES,
      callback: async (response) => {
        if (response.error) {
          reject(new Error(response.error_description || response.error));
          return;
        }
        try {
          const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
            headers: { Authorization: `Bearer ${response.access_token}` },
          });
          if (!res.ok) throw new Error('Failed to fetch user profile.');
          const profile = await res.json();
          // Returns { name, email, picture, sub }
          resolve(profile);
        } catch (err) {
          reject(err);
        }
      },
    });
    client.requestAccessToken({ prompt: 'select_account' });
  });
}

export function isSignedIn() {
  return Boolean(accessToken);
}

async function driveFetch(url, options = {}) {
  if (!accessToken) {
    throw new Error('Not signed in to Google Drive.');
  }
  const res = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...(options.headers || {}),
    },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Drive API error (${res.status}): ${text}`);
  }
  return res;
}

export async function findRootFolder(name = ROOT_FOLDER_NAME) {
  const q = `name = '${name.replace(/'/g, "\\'")}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`;
  const params = new URLSearchParams({
    q,
    fields: 'files(id, name, mimeType)',
    pageSize: '10',
  });
  const res = await driveFetch(`${DRIVE_API}/files?${params}`);
  const data = await res.json();
  return data.files?.[0] || null;
}

export async function listFolderContents(folderId, tokenOverride = null) {
  const token = tokenOverride || accessToken;
  const query = encodeURIComponent(`'${folderId}' in parents and trashed = false`);
  const fields = encodeURIComponent(
    'files(id, name, mimeType, size, modifiedTime, webViewLink, webContentLink)'
  );

  // Use OAuth token if signed in as admin; otherwise use the public API Key
  let authQuery = '';
  const headers = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  } else if (API_KEY) {
    authQuery = `&key=${API_KEY}`;
  } else {
    throw new Error(
      'Neither an OAuth access token nor VITE_GOOGLE_API_KEY is available.'
    );
  }

  const res = await fetch(
    `${DRIVE_API}/files?q=${query}&fields=${fields}&orderBy=folder,name&pageSize=100${authQuery}`,
    { headers }
  );

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Google Drive API error (${res.status}): ${text}`);
  }

  const data = await res.json();
  return data.files || [];
}

export async function createSubfolder(name, parentId) {
  const res = await driveFetch(`${DRIVE_API}/files`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name,
      mimeType: 'application/vnd.google-apps.folder',
      parents: [parentId],
    }),
  });
  return res.json();
}

export async function uploadFile(file, parentId) {
  const metadata = {
    name: file.name,
    parents: [parentId],
  };
  const form = new FormData();
  form.append(
    'metadata',
    new Blob([JSON.stringify(metadata)], { type: 'application/json' })
  );
  form.append('file', file);

  const res = await driveFetch(`${UPLOAD_API}/files?uploadType=multipart`, {
    method: 'POST',
    body: form,
  });
  return res.json();
}

export async function renameDriveItem(fileId, newName) {
  const res = await driveFetch(`${DRIVE_API}/files/${fileId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: newName }),
  });
  return res.json();
}

export async function deleteDriveItem(fileId) {
  await driveFetch(`${DRIVE_API}/files/${fileId}`, {
    method: 'DELETE',
  });
  return true;
}

export async function downloadFileBlob(fileId) {
  const res = await driveFetch(`${DRIVE_API}/files/${fileId}?alt=media`);
  return res.blob();
}