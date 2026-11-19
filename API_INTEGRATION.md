# Backend integration

All HTTP lives in `src/api/` (`client.ts`, `types.ts`, `catalog.ts`, `cache.ts`). If your backend differs from the
contract below, change only those files (mainly `catalog.ts` + `types.ts`).

Config: copy `.env.example` to `.env` (`VITE_API_BASE_URL`, `VITE_ASSET_BASE_URL`, `VITE_DEV_PROXY_TARGET`).

## Contract used today (base `/api/v1`)

| Method | Path | Response | Client cache |
|---|---|---|---|
| GET | `/catalog/filters` | `{ makes: {name,slug}[], categories: {name,slug}[], ... }` | 10 min |
| GET | `/catalog/models?car_brand=Toyota,Kia` | `string[]` or `{ car_models: string[] }` | 10 min |
| GET | `/catalog/parts` | `{ data: ApiProduct[], meta: { total, page, pageSize, total_pages? } }` | 1 min |
| GET | `/catalog/parts/:id` | `ApiProduct`, or 404 | 1 min |
| GET | `/branches` | `{ data: ApiBranch[] }` (only `ACTIVE` are shown) | 10 min |

`/catalog/parts` query params: `q`, `car_brand` (comma list), `category` (comma list), `car_model`, `min_price`,
`max_price`, `in_stock=true`, `sort` (`price_asc` | `price_desc` | `name_asc`), `page`, `limit`.
`car_brand` / `category` are matched by their display names (e.g. `Land Rover`, `Yağlar`).

## Request handling

* Every read goes through `src/api/cache.ts` via `useQuery` (`src/hooks/useQuery.ts`):
  identical in-flight requests are shared, results are cached in memory (stale-while-revalidate), and a shared
  request is only aborted when no component is waiting for it any more.
* `apiGet` aborts requests after 15 s (shown as the normal error box with a Retry button).
* Define new endpoints as a query (`{ key, ttl, fetch }`) in `catalog.ts` and consume them with `useQuery`.
