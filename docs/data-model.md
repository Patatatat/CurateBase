# CurateBase Data Model & Migration Guide

CurateBase stores all personal library data locally in the browser using **IndexedDB** (`curatebase_db`, schema version `2`). No remote server, account, or telemetry service is required.

## Core Entities

### `Collection`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `id` | `string` | Yes | Stable identifier (e.g. `col_<uuid>`) |
| `name` | `string` | Yes | Display name of the collection |
| `color` | `string` | Yes | 6-digit hex color label (e.g. `#2f6f9f`) |
| `description` | `string` | No | Optional short note describing the collection |
| `createdAt` | `string` | Yes | ISO-8601 creation timestamp |
| `updatedAt` | `string` | Yes | ISO-8601 last-modified timestamp |

### `ReferenceItem`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `id` | `string` | Yes | Stable identifier (e.g. `ref_<uuid>`) |
| `url` | `string` | Yes | Validated `http:` or `https:` URL as saved |
| `normalizedUrl` | `string` | Yes | Canonical URL used for duplicate detection |
| `title` | `string` | Yes | Manually entered or imported title |
| `description` | `string` | Yes | Short summary (may be empty string) |
| `sourceType` | `SourceType` | Yes | One of `article`, `documentation`, `video`, `repository`, `tool`, `website`, `paper`, `idea` |
| `notes` | `string` | Yes | Personal annotations (may be empty string) |
| `tags` | `string[]` | Yes | Case-insensitively deduplicated tag labels |
| `collectionIds` | `string[]` | Yes | Zero or more `Collection.id` values (many-to-many) |
| `createdAt` | `string` | Yes | ISO-8601 creation timestamp |
| `updatedAt` | `string` | Yes | ISO-8601 last-modified timestamp |
| `metadata` | `ReferenceMetadata` | No | Optional user-entered `author`, `siteName`, `publishedDate` |

## URL Normalization Rules

Used for duplicate detection (`src/utils/url.ts`) while keeping the original `url` intact:

1. Lowercase the scheme (`http:`/`https:`) and hostname.
2. Remove default ports (`:80` for `http:`, `:443` for `https:`).
3. Collapse consecutive duplicate slashes in the path.
4. Strip a trailing slash on non-root paths (and root paths without query/hash).
5. **Preserve all query parameters** and their order/values (never strip `?id=`, `?v=`, etc.).
6. Strip bare empty `#` fragments while keeping meaningful `#section` anchors.
7. Strictly reject non-`http:`/`https:` schemes (e.g. `javascript:`, `data:`, `file:`, `chrome:`).

## Portable JSON Export Envelope (`v2`)

```json
{
  "schemaVersion": 2,
  "exportedAt": "2026-12-25T12:00:00.000Z",
  "app": "CurateBase",
  "scope": "full",
  "collections": [],
  "references": []
}
```

## Migrations

### `v1` → `v2`

Legacy v1 JSON exports or IndexedDB records are automatically migrated without silent data loss:

- Singular `collectionId: string` → `collectionIds: string[]`.
- Missing `normalizedUrl` → recomputed using `normalizeUrl(url)`.
- Missing `description`, `notes`, or `tags` → defaulted safely.
- Invalid or unsafe URLs → excluded from import and reported clearly to the user with the exact reason.

### IndexedDB Object Stores

- `collections` (`keyPath: 'id'`)
- `references` (`keyPath: 'id'`, indexes: `normalizedUrl`, `createdAt`, `sourceType`, multi-entry `collectionIds`, multi-entry `tags`)
- `meta` (`keyPath: 'key'`, stores `{ key: 'seeded', value: true }` so clearing the library never re-seeds unexpectedly on reload)
