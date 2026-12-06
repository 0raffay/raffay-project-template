---
doc: file-storage
kind: rules
copy-to: docs/guidelines/libraries/file-storage.md
applies-to: apps/api, apps/web
read-when: uploading, storing, serving or deleting files
---

# File Storage

All files go through **`StorageService`** with two drivers: **`local`** (disk, the default in development:
no S3 or MinIO needed) and **`s3`** (AWS S3 or MinIO, production). Files are **private** and tracked in a
`files` table. Clients upload with the **upload flow** and attach the returned `fileId` to a resource.

## 1. Decisions

| Topic | Our choice |
|---|---|
| Abstraction | `StorageService` (abstract class) in `providers/storage/`. App code never imports the AWS SDK |
| Drivers | `local` (`STORAGE_LOCAL_PATH`, default `./storage`) · `s3` (`@aws-sdk/client-s3` + `@aws-sdk/s3-request-presigner`) |
| Visibility | private only. Access through signed URLs (s3) or the API (local), after a permission check |
| Upload | direct from the browser: presigned `PUT` (s3) or an API upload URL with a signed token (local) |
| Tracking | `files` table (feature `uploads`), status `pending` → `ready` |
| Keys | `org/<orgId>/<purpose>/<fileId>` (+ original extension). Never the user's filename in the key |
| Limits | per **purpose** in contracts: allowed MIME types + max size (`FILE_PURPOSES`) |
| Cleanup | daily job deletes `pending` files older than 24h and files detached for 7 days |

## 2. Where code lives

```
apps/api/src/providers/storage/
├── storage.module.ts           picks the driver from STORAGE_DRIVER
├── storage.service.ts          abstract: put, getStream, head, delete, createUploadTarget, getDownloadUrl
├── local.driver.ts             fs under STORAGE_LOCAL_PATH; upload/download through API routes with signed tokens
└── s3.driver.ts                S3Client (endpoint, region, forcePathStyle); presigned PUT/GET
apps/api/src/features/uploads/  files entity, POST /uploads, POST /uploads/:id/complete, GET /files/:id, cleanup job
packages/contracts/src/uploads/ FILE_PURPOSES, createUploadSchema, uploadTargetSchema, fileSchema
apps/web/src/features/uploads/  useUpload() hook + <FileDropzone> / <AvatarUpload> components
```

## 3. The upload flow

```
1. POST /api/v1/uploads { purpose, filename, contentType, size }
   → validates purpose limits, creates files row (pending)
   → 201 { fileId, upload: { method: 'PUT', url, headers } }
2. Browser PUTs the bytes to upload.url (S3/MinIO directly, or the API's local upload route)
3. POST /api/v1/uploads/:fileId/complete
   → head() the object: exists, size and content type match → status ready
4. Client sends fileId with the resource: PATCH /me { avatarFileId } / POST /leads/:id/attachments { fileId }
   → service checks the file is ready, same org, right purpose, uploaded by this user, then links it
```

```ts
// contracts/uploads/uploads.enums.ts
export const FILE_PURPOSES = {
  avatar:        { maxBytes: 2 * MB,  types: ['image/jpeg', 'image/png', 'image/webp'] },
  'org-logo':    { maxBytes: 2 * MB,  types: ['image/png', 'image/svg+xml', 'image/webp'] },
  attachment:    { maxBytes: 20 * MB, types: ['application/pdf', 'image/jpeg', 'image/png'] },
} as const;
```
SVG uploads are served with `Content-Disposition: attachment` or sanitized, never inline as-is.

## 4. Serving files

- `GET /api/v1/files/:id` → permission check (org + the owning resource's permission) →
  `302` to a short-lived signed URL (s3, 15 min) or a stream (local).
- Images shown in lists (avatars, logos): the response includes a `url` field with a signed URL valid for
  ~1 hour, generated when serializing, so lists don't need one request per image.
- `Content-Disposition` uses the sanitized original filename.

## 5. Web

```ts
const { upload, progress, isUploading } = useUpload('attachment');
const file = await upload(selectedFile);        // runs steps 1–3 (axios PUT with onUploadProgress)
await addAttachment.mutateAsync({ leadId, fileId: file.id });
```
Validate type and size on the client first (same `FILE_PURPOSES`) for fast feedback. The server still checks.

## 6. Local, MinIO, S3

| Setup | Env |
|---|---|
| Local disk (default) | `STORAGE_DRIVER=local` |
| MinIO (compose profile `storage-s3`) | `STORAGE_DRIVER=s3`, `S3_ENDPOINT=http://localhost:9000`, `S3_FORCE_PATH_STYLE=true`, bucket created by the compose init container |
| AWS S3 | `STORAGE_DRIVER=s3`, `S3_REGION`, `S3_BUCKET`, keys (or an instance role) |

The bucket needs CORS allowing `PUT` from `WEB_URL` (with `Content-Type`), and no public access.
Backups: bucket versioning or a nightly sync (`09-deployment/`). The local `./storage` folder is git-ignored.

## 7. Rules

- Never stream large files through JSON bodies or base64.
- Never trust the client's content type alone: check `head()` after upload. For high-risk products, add
  magic-byte sniffing or a virus-scan job before `ready`.
- Deleting a resource detaches its files. The cleanup job deletes them later (allows undo).
- Image resizing/thumbnails, if needed: a job with `sharp` writing variants as new keys.
- Uploads and downloads are listed in the feature's §7 Endpoints like any other.

## 8. Testing

- e2e uses the `local` driver in a temp dir: create upload → PUT to the local URL → complete → attach →
  download. Plus: wrong type/size (400), another org's fileId (404), not-ready file (422).
- One integration test runs the `s3` driver against a MinIO Testcontainer (optional, CI only).

## 9. Gotchas

| Symptom | Cause | Fix |
|---|---|---|
| Browser PUT fails with CORS | bucket CORS missing | add the CORS rule for `WEB_URL` |
| `SignatureDoesNotMatch` | `Content-Type` sent differs from the presigned one | send the exact `headers` from the upload target |
| MinIO "bucket not found" / DNS errors | virtual-host style addressing | `S3_FORCE_PATH_STYLE=true` |
| Files readable after the user lost access | long-lived signed URLs | keep signed URLs short; check permissions on `GET /files/:id` |
