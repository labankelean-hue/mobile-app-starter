# API Endpoints — `/api/v1/`

Envelope: `{data: ...}` single, `{data:{items,nextCursor}}` collections, `{error:{code,message,details,request_id}}` failures. All timestamps ISO-8601 or epoch-ms per existing frontend contract (posts/comments/notifications use epoch-ms `createdAt`/`created_at` as today — keep consistent per resource family).

## Auth (`apps.accounts`)

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | `/auth/register/` | public | email+password+profile basics → tokens |
| POST | `/auth/login/` | public | → access+refresh |
| POST | `/auth/refresh/` | public | rotate refresh |
| POST | `/auth/logout/` | user | blacklist refresh |
| GET/PATCH | `/me/` | user | current user payload (compat) |

## Profiles & social identity (`apps.profiles`)

| Method | Path | Purpose |
|---|---|---|
| GET/PATCH | `/profiles/me/` | own profile incl. visibility settings |
| GET | `/profiles/<user_id>/` | public profile (privacy-filtered) |
| GET | `/profiles/<user_id>/followers/` · `/following/` | lists (private → approved only) |
| GET | `/profiles/<user_id>/mutual/` | mutual followers with viewer |
| POST/DELETE | `/follows/<user_id>/` | follow/unfollow (idempotent; private→request) |
| GET | `/follows/requests/` | pending incoming/outgoing |
| POST | `/follows/requests/<id>/approve|reject/` | decide |
| POST/DELETE | `/users/<id>/block/` · `/users/<id>/mute/` | safety controls |
| POST | `/profiles/me/verification/` | request verification |
| GET | `/people/suggested/` | recommendations (compat path kept) |

## Pages (`apps.pages`)

| Method | Path | Purpose |
|---|---|---|
| GET/POST | `/pages/` | list (visible) / create |
| GET/PATCH/DELETE | `/pages/<id>/` | detail / manager edit / owner delete |
| GET | `/pages/<id>/followers/` | followers |
| POST/DELETE | `/pages/<id>/follow/` | follow/unfollow |
| GET/POST | `/pages/<id>/members/` | list / invite |
| PATCH/DELETE | `/pages/<id>/members/<user_id>/` | role change / remove (perm-gated) |
| POST | `/pages/<id>/transfer/` | owner-only ownership transfer |
| GET/POST | `/pages/<id>/invitations/` | pending invites |
| POST | `/pages/<id>/verification/` | request verification |
| GET/PATCH | `/pages/<id>/settings/` | manager settings |
| GET | `/pages/<id>/analytics/` | manager analytics |
| GET/POST | `/pages/<id>/posts/` | page feed / publish as page |

## Groups (`apps.groups`)

| Method | Path | Purpose |
|---|---|---|
| GET/POST | `/groups/` | discoverable list / create |
| GET/PATCH/DELETE | `/groups/<id>/` | detail (visibility-filtered) |
| POST | `/groups/<id>/join/` · DELETE leave | membership actions |
| GET/POST | `/groups/<id>/requests/` | join requests; approve/reject |
| GET/POST | `/groups/<id>/invitations/` | invites; accept/decline |
| GET/PATCH/DELETE | `/groups/<id>/members/…` | roster, role, suspend/ban/restore |
| GET/POST | `/groups/<id>/rules/` | rules |
| GET | `/groups/<id>/posts/` | group feed (members for private/hidden) |
| GET | `/groups/<id>/analytics/` | manager analytics |
| — | `/communities/*` | **compat alias** → groups (deprecated, keep until frontend migrates) |

## Content (`apps.content`)

| Method | Path | Purpose |
|---|---|---|
| GET/POST | `/posts/` | list own+visible / create (user\|page\|group owner) |
| GET/PATCH/DELETE | `/posts/<id>/` | detail / edit / delete (owner or moderator) |
| POST | `/posts/<id>/publish/` · `/schedule/` · `/pin/` · `/hide/` | lifecycle |
| GET/POST | `/posts/<id>/comments/` | list / create |
| PATCH/DELETE | `/comments/<id>/` | edit/delete own; moderator override |
| POST | `/posts/<id>/reactions/` `{kind}` · DELETE | set/change reaction (re-POST same kind removes) / clear all — **implemented in `apps.core`** |
| POST | `/posts/<id>/share/` `{commentary,repost}` · GET `/posts/<id>/shares/` | share w/ attribution — **implemented** |
| POST/DELETE | `/posts/<id>/media(/<media_id>)/` | attach/remove media — **implemented** |
| PATCH/DELETE | `/comments/<id>/` · POST `/comments/<id>/reactions/` | edit/delete · react — **implemented** |
| GET | `/hashtags/` · `/hashtags/<name>/posts/` | trending tags / tag feed — **implemented** (`/trending/` legacy kept) |
| GET/POST | `/posts/` · GET/PATCH/DELETE `/posts/<id>/` | list / create (personal\|page\|group) / detail·edit·delete — **implemented** |

## Feeds (`apps.feeds`)

| Method | Path | Purpose |
|---|---|---|
| GET | `/feeds/?type=for-you|following|campus|trending` | ranked cursor feed |
| GET | `/feeds/pages/<id>/` · `/feeds/groups/<id>/` | entity feeds |

## Notifications (`apps.notifications`)

| Method | Path | Purpose |
|---|---|---|
| GET | `/notifications/` | cursor list, `?unread=1` |
| POST | `/notifications/read/` · `/notifications/<id>/read/` | mark read |
| GET | `/notifications/unread-count/` | badge count |
| GET/PATCH | `/notifications/preferences/` | per-kind toggles |

## Discovery (`apps.discovery`)

| Method | Path | Purpose |
|---|---|---|
| GET | `/search/?q=&type=` | people/pages/groups/posts/hashtags/events |
| GET | `/search/suggest/` | typeahead |
| GET/DELETE | `/search/history/` | per-user history |
| GET | `/search/popular/` | trending queries |

## Moderation (`apps.moderation`)

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/moderation/reports/` | moderator | queue |
| POST | `/moderation/reports/<id>/resolve/` | moderator | action + reason |
| GET | `/moderation/actions/` · `/appeals/` | moderator/user | audit & appeals |
| POST | `/moderation/appeals/` | user | appeal own action |

## Analytics (`apps.analytics`)

| Method | Path | Purpose |
|---|---|---|
| GET | `/analytics/me/` | own profile stats |
| GET | `/analytics/pages/<id>/` · `/groups/<id>/` | manager-only |
| GET | `/analytics/platform/` | staff-only |

## Preserved legacy (`apps.core`)

`/conversations/*`, `/messages/*`, `/events/*`, `/stories/` unchanged.
