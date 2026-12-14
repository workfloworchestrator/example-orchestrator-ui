## Updating library version in pnpm-lock.yaml.

The version of dependency `@orchestrator-ui/orchestrator-ui-components` is pinned to an exact version in package.json and
pnpm-lock.yaml. When a new version of the component library is available this repository needs to be explicitly updated.
A plain `pnpm update` stays inside the pinned version, so the update needs `--latest`, which moves the pin to the npm
`latest` dist-tag (the newest stable release, never a prerelease).

When a new version of the component library packages is published to npm, a webhook is called that triggers a workflow that updates the packages and
opens a pull request in this repo. This way they should stay aligned. In some cases the component library needs an accompanying change in this
repository to build correctly. In that case the workflow checks faisl and a manual fix is needed.

To manually update the versions use `update-orchestrator-ui-components.sh` or run these commands

```bash
pnpm update --latest @orchestrator-ui/orchestrator-ui-components
```

## Upgrading an app based on this example from 8.x to 10.x

Doing a fresh install from this example should work without problems. If you have created your own app based on this example and want to upgrade
that to the latest version of the component library additional steps are needed.

Version 10 of `@orchestrator-ui/orchestrator-ui-components` requires `@elastic/eui@^122.1.0` and `next@^16`. Apps based on an older
version of this example pin `@elastic/eui` to `^113.0.0`, so `npm update @orchestrator-ui/orchestrator-ui-components` fails with an
`ERESOLVE` error. Editing only the EUI version is not enough either: because the dependency is declared as `*`, npm keeps the
locked 8.x version, which in turn pins EUI 113. Follow these steps instead. See [breaking-changes.md](breaking-changes.md) for what
changes in behaviour.

1. Use Node.js 20.9 or higher everywhere you build, including CI and the `FROM` lines in your `Dockerfile` (e.g. `node:24-alpine`).

2. Update these entries in `package.json`:

    ```json
    "dependencies": {
        "@elastic/charts": "^73.2.1",
        "@elastic/eui": "^122.1.0",
        "next": "^16.3.5",
        "next-intl": "^4.14.6"
    },
    "overrides": {
        "next-query-params": {
            "next": "$next"
        }
    }
    ```

    The override is needed because `next-query-params` does not yet list Next.js 16 as a supported peer. `next-intl` must be
    updated as well: the app's `IntlProvider` and the component library have to use the same major version.

3. Install the component library with an explicit version, then update the related packages:

    ```bash
    npm install @orchestrator-ui/orchestrator-ui-components@^10.2.0
    npm update @orchestrator-ui/eslint-config-custom @orchestrator-ui/jest-config @orchestrator-ui/tsconfig
    ```

    This replaces `*` with `^10.2.0` in `package.json`, which is fine for apps outside the Turborepo setup. If npm still reports
    `ERESOLVE`, run `rm -rf node_modules package-lock.json && npm install`.

4. Apply the code changes:

    - In `pages/api/auth/[...nextauth].ts` import `OAuthConfig` from `next-auth/providers/oauth` instead of `next-auth/providers`.
    - Add `'pydantic-forms'` to `transpilePackages` in `next.config.js`.
    - Add `next-env.d.ts` to `.prettierignore`. Next.js 16 regenerates it on every build in a format prettier rejects.
    - If you have Jest tests: `next-intl` is now ESM-only. Replace `transformIgnorePatterns` with the one from
      `@orchestrator-ui/jest-config` after calling `createJestConfig` (see the comment in that package's `jest-base.config.js`).

5. Verify:

    ```bash
    npm run tsc && npm run lint && npm run prettier && npm run test && npm run build
    npm ls @elastic/eui next next-intl   # each should be listed with a single version
    ```

    Type errors at this point usually come from your own code using removed exports or renamed EUI tokens; see
    [breaking-changes.md](breaking-changes.md).

## Upgrading an app based on this example from 10.x to 11.x

Version 11 of `@orchestrator-ui/orchestrator-ui-components` has the same peer dependencies as version 10, so no other packages
need to be updated. If your app is still on 8.x, follow the steps above first. See [breaking-changes.md](breaking-changes.md)
for the full list of changes.

1. Install the component library with an explicit version:

    ```bash
    npm install @orchestrator-ui/orchestrator-ui-components@^11.0.0
    ```

    With pnpm use `pnpm add @orchestrator-ui/orchestrator-ui-components@^11.0.0`.

2. Apply the code changes:

    - Delete `pages/search.tsx`.
    - In `pages/_app.tsx` remove the `Search` item from `addMenuItems`, and the `useRouter` and `WfoMenuItemLink` imports if
      nothing else uses them.
    - Rename `highlight_indices` to `highlightIndices` and `matching_fields` to `matchingFields` where you use search results
      or `WfoHighlightedText`.
    - If you use `WfoStructuredSearchTable` in your own pages, replace `onShowMore` with the pagination props `pageIndex`,
      `onChangePage`, `onShowNextPage`, `paginationMode` and `loadedPageCount`.

3. Verify:

    ```bash
    npm run tsc && npm run lint && npm run prettier && npm run test && npm run build
    ```

    Type errors at this point usually come from your own code using removed exports; see
    [breaking-changes.md](breaking-changes.md). Then check the subscriptions list against your backend: searching, filtering,
    paging and exporting.

## Upgrading an app based on this example from 11.x to 12.x

Version 12 of `@orchestrator-ui/orchestrator-ui-components` requires `next@^16.4.5` since 12.3. The other peer dependencies
are the same as for version 11. If your app is still on 10.x, follow the steps above first. See
[breaking-changes.md](breaking-changes.md) for the full list of changes.

1. Install the component library with an explicit version and update Next.js:

    ```bash
    npm install @orchestrator-ui/orchestrator-ui-components@^12.3.1 next@^16.4.5
    ```

    With pnpm use `pnpm add @orchestrator-ui/orchestrator-ui-components@^12.3.1 next@^16.4.5`. This example itself now uses
    pnpm, but your app does not have to switch.

2. Apply the code changes:

    - If you use `WfoStructuredSearchTable` or `WfoFilterBuilder` in your own pages, add the `entityKind` prop, e.g.
      `entityKind={EntityKind.SUBSCRIPTION}`.
    - If your code uses the subscriptions list columns `productName`, `tag`, `customerFullname` or `customerShortcode`,
      rename them to `product.name`, `product.tag`, `customer.fullname` and `customer.shortcode`.
    - Optional: to show the toggle for the new (beta) workflow layouts, read `SHOW_BETA_WORKFLOW_LAYOUT_TOGGLE` in
      `configuration/configuration.ts` and set `showBetaWorkflowLayoutToggle` in the `OrchestratorConfig`, as this example
      does.

3. Check `pages/api/auth/[...nextauth].ts`:

    - The session should contain `accessTokenExpiresAt` in seconds since epoch, as in this example. Without it the session is
      fetched for every API call.
    - Code in `events.signOut` no longer runs when the access token expires, only when the user logs out.

4. Verify:

    ```bash
    npm run tsc && npm run lint && npm run prettier && npm run test && npm run build
    ```

    Then check against your backend: the subscriptions list and the metadata pages (searching, filtering, paging and
    exporting), and what happens when the access token expires.

## Upgrading an app based on this example from 12.x to 13.x

Version 13 of `@orchestrator-ui/orchestrator-ui-components` has the same peer dependencies as version 12.3, so no other
packages need to be updated. It requires orchestrator-core 5.7.0 or higher. If your app is still on 11.x, follow the steps
above first. See [breaking-changes.md](breaking-changes.md) for the full list of changes.

1. Upgrade your backend to orchestrator-core 5.7.0 or higher.

2. Install the component library with an explicit version:

    ```bash
    npm install @orchestrator-ui/orchestrator-ui-components@^13.0.0
    ```

    With pnpm use `pnpm add @orchestrator-ui/orchestrator-ui-components@^13.0.0`.

3. Move the schedules pages to `pages/schedules`, where this example has them:

    ```bash
    mkdir pages/schedules
    git mv pages/metadata/scheduled-tasks.tsx pages/schedules/index.tsx
    git mv pages/metadata/schedule-task-form.tsx pages/schedules/new.tsx
    ```

    If you did not change these pages, copy `pages/schedules/index.tsx` and `pages/schedules/new.tsx` from this example
    instead. Otherwise apply these changes to the moved files:

    - In `pages/schedules/index.tsx` replace `WfoScheduledTasksPage` with `WfoSchedulesPage`.
    - In `pages/schedules/new.tsx` replace `WfoScheduleTaskFormPage` with `WfoScheduleFormPage`.
    - In both files use `PolicyResource.NAVIGATION_SCHEDULES` instead of `PolicyResource.NAVIGATION_METADATA`.

4. Allow the resource `/orchestrator/schedules/` in your policy. Without it the Schedules menu item is hidden.

5. Apply the other code changes:

    - Rename the `getTableColumnConfig` prop of `WfoSubscriptionsListPage` to `overrideDefaultTableColumns`.
    - If you pass `overrideDefaultTableColumns` to `WfoWorkflowsListPage` or `WfoTasksListPage`, rename the columns
      `productName`, `tag`, `customer` and `customerAbbreviation` to `product.name`, `product.tag`, `customer.fullname` and
      `customer.shortcode`.
    - Replace links to `/metadata/scheduled-tasks` and `/metadata/schedule-task-form`, and the constants
      `PATH_METADATA_SCHEDULED_TASKS` and `PATH_METADATA_ADD_SCHEDULE_TASK_FORM`, with `PATH_SCHEDULES` and
      `PATH_SCHEDULES_NEW`.
    - If you replace the `startProcess` endpoint, build its path with `toPathSegment(workflowName)`.
    - If you override translations, move `main.metadataScheduledTasks` to `main.schedules` and `metadata.scheduledTasks.*` to
      `schedules.*`.

6. Verify:

    ```bash
    npm run tsc && npm run lint && npm run prettier && npm run test && npm run build
    ```

    Type errors at this point usually come from your own code using removed queries or exports; see
    [breaking-changes.md](breaking-changes.md). Then check against your backend: the Schedules menu item and pages, and the
    workflows and tasks lists (searching, filtering, paging and exporting).
