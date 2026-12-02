# Breaking Changes

## Schedules moved to the main menu (orchestrator-ui-components major release)

Schedules is now a main menu item below Tasks, at `/schedules` and `/schedules/new`. It is no longer part of Metadata.

Move the page files:

| Old                                     | New                         | Component             |
| --------------------------------------- | --------------------------- | --------------------- |
| `pages/metadata/scheduled-tasks.tsx`    | `pages/schedules/index.tsx` | `WfoSchedulesPage`    |
| `pages/metadata/schedule-task-form.tsx` | `pages/schedules/new.tsx`   | `WfoScheduleFormPage` |

Renamed and removed exports:

| Old                                    | New                   |
| -------------------------------------- | --------------------- |
| `WfoScheduledTasksPage`                | `WfoSchedulesPage`    |
| `WfoScheduleTaskFormPage`              | `WfoScheduleFormPage` |
| `PATH_METADATA_SCHEDULED_TASKS`        | `PATH_SCHEDULES`      |
| `PATH_METADATA_ADD_SCHEDULE_TASK_FORM` | `PATH_SCHEDULES_NEW`  |

New permission: wrap both pages in `WfoPolicyRenderPageFallback` with `PolicyResource.NAVIGATION_SCHEDULES` (`/orchestrator/schedules/`). Your policy must allow this resource, otherwise the menu item is hidden.

Translation keys moved (only relevant if you override them):

| Old                            | New                                        |
| ------------------------------ | ------------------------------------------ |
| `main.metadataScheduledTasks`  | `main.schedules`                           |
| `metadata.scheduledTasks.*`    | `schedules.*` (plus new `schedules.title`) |
| `metadata.tabs.scheduledTasks` | removed                                    |

The old URLs `/metadata/scheduled-tasks` and `/metadata/schedule-task-form` show "page not found".

## Commit: edec88ccce4ac168d7e23c29477ee42748d20778 (Tue Jun 4 16:09:42 2024 +0200)

Renaming environment variables:

| Old                          | New                           |
| ---------------------------- | ----------------------------- |
| AUTH_ACTIVE                  | OAUTH2_ACTIVE                 |
| NEXTAUTH_CLIENT_ID           | OAUTH2_CLIENT_ID              |
| NEXTAUTH_CLIENT_SECRET       | OAUTH2_CLIENT_SECRET          |
| NEXTAUTH_ID                  | NEXTAUTH_PROVIDER_ID          |
| NEXTAUTH_ID                  | NEXTAUTH_PROVIDER_NAME        |
| NEXTAUTH_ISSUER              | OIDC_CONF_FULL_WELL_KNOWN_URL |
| NEXTAUTH_WELL_KNOWN_OVERRIDE | OIDC_CONF_FULL_WELL_KNOWN_URL |

Note: `NEXTAUTH_ID` is split up in 2 new environment variables. The `NEXTAUTH_ISSUER` and `NEXTAUTH_WELL_KNOWN_OVERRIDE` are replaced by one new environment variable.
