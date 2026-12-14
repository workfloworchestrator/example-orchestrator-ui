# Breaking Changes

## orchestrator-ui-components 12.x

Upgrading from `@orchestrator-ui/orchestrator-ui-components` 11.x to 12.x requires changes in apps based on this example. See
[update-instructions.md](update-instructions.md) for the upgrade steps.

Required versions:

| Package / tool | Old       | New                    |
| -------------- | --------- | ---------------------- |
| `next`         | `^16.0.0` | `^16.4.5` (since 12.3) |

Version 12.0 is a major version because the library repository switched to pnpm and now declares `react-hook-form` and
`refractor` as its own dependencies. This needs no change in your app.

Changes that require a change in your own code:

- **`WfoStructuredSearchTable` and `WfoFilterBuilder` (12.1):** the `entityKind` prop is required. It sets the search paths
  that the filter builder and the column filters use. `useBuildColumnFilter` takes the `entityKind` as its second argument.
- **Subscriptions list column keys (12.1):** the columns `productName`, `tag`, `customerFullname` and `customerShortcode` are
  now `product.name`, `product.tag`, `customer.fullname` and `customer.shortcode`, and the rows have the type
  `SubscriptionSearchListItem`. Hidden columns that users stored are migrated once. To change the columns, use the
  `getTableColumnConfig` prop of `WfoSubscriptionsListPage` (12.2).
- **`getSubscriptionListSearch` (12.1):** the payload `columns` are GraphQL fields (`'product.name'`), not search paths
  (`'subscription.product.name'`). `getGraphqlField` is removed.
- **Removed exports (12.2):** `workflowFieldMapper`, `graphQlWorkflowListMapper`, `mapWorkflowDefinitionToWorkflowListItem`
  and the `TaskListExportItem` type.
- **`OPERATOR_MAP` (12.1):** the type is `Record<SearchOperator, OperatorDisplay>`, so indexing it with a plain string no
  longer type checks.
- **Deprecated (12.2):** `WfoProcessListActions` and `WfoViewDetailsButton` are still exported, but the library no longer uses
  them. Use the new `WfoMenu`, `WfoMenuItem` and `WfoMenuSeparator` with the `renderRowActions` prop of the tables.

Changes in behaviour:

- **Expired access token (12.1):** on a REST 401 or a GraphQL `not_authenticated` error the user is sent to sign in again
  (`signIn()`) instead of being signed out. `events.signOut` in your next-auth configuration no longer runs on an expired
  token, only on Log out. More than 3 sign-ins within a minute signs the user out.
- **Session (12.1):** the session is fetched once for all API calls and reused until shortly before
  `session.accessTokenExpiresAt` (seconds since epoch). When the server sets `session.error`, `WfoAuth` shows a spinner and
  signs in again. The `[...nextauth].ts` of this example sets `accessTokenExpiresAt`; check your own version.
- **GraphQL search (12.1, 12.2):** the metadata products, product blocks, resource types, workflows and tasks pages use the
  GraphQL search with the structured search table, like the subscriptions list. `version-compatibility.json` lists no new
  minimum orchestrator-core version for this: check these pages against your backend.
- **Row menu (12.2):** `WfoAdvancedTable` and `WfoStructuredSearchTable` show one `...` menu per row instead of the expand
  icon column. "View details" is its first item.
- **CSV exports (12.1, 12.3):** search list exports are named by the translated column labels. A value that starts with `=`,
  `+`, `-`, `@`, a tab or a carriage return gets a leading `'`, and quotes inside a value are doubled.
- **Start workflow links (12.3.1):** a link that pre-fills the form with `subscriptionId` or `productId` asks for
  confirmation before the workflow or task is started.
- **Form fields (12.1):** form fields use the form background colours of EUI, so enabled fields look different.
- **Beta layouts (12.1):** setting the new optional `showBetaWorkflowLayoutToggle` in your `OrchestratorConfig` shows a toggle
  for the new layouts of the start workflow and process detail pages. Nothing changes when it is not set.
- **Translations (12.x):** no keys are removed. 35 keys are new: add them if you maintain a complete locale of your own.

## orchestrator-ui-components 11.x

Upgrading from `@orchestrator-ui/orchestrator-ui-components` 10.x to 11.x requires changes in apps based on this example. See
[update-instructions.md](update-instructions.md) for the upgrade steps. The required versions of Node.js, `@elastic/eui`, `next`
and `next-intl` are the same as for 10.x.

Changes that require a change in your own code:

- **Search (beta) page removed (11.0):** remove your `/search` page and the `Search` menu item that use `WfoSearch`.
- **Removed exports (11.0):**
    - Components: `WfoSearch`, `WfoSearchResults`, `WfoSearchResultItem`, `WfoSearchEmptyState`, `WfoSearchLoadingState`,
      `WfoSearchMetadataHeader`, `WfoSearchPaginationInfo`, `WfoPathBreadcrumb`, `FilterGroup`, `WfoConditionRow` and its
      selectors, `WfoValueControl`, `WfoAvailabilityCheck`, `WfoBackendUnavailable`.
    - Search page utils such as `buildSearchParams`, `isFilterValid`, `getDetailUrl` and `ENTITY_TABS`.
    - Hooks: `useSearchAvailability` and the `BackendFeatureStatus` type.
    - RTK: `useLazySearchQuery`, `useSearchWithPaginationMutation`, `useCheckSearchAvailabilityQuery` and
      `SearchPaginationPayload`.
- **Search results use camelCase (11.0):** `MatchingField.highlight_indices` is now `highlightIndices` and
  `SearchResult.matching_fields` is now `matchingFields`, which also changes `SubscriptionListItem.score`. `useSearchQuery` and
  `useSearchExportMutation` return this shape. The `highlight_indices` prop of `WfoHighlightedText` is now `highlightIndices`.
- **`WfoStructuredSearchTable` props (11.0):** `onShowMore` is removed. `pageIndex`, `onChangePage`, `onShowNextPage`,
  `paginationMode` (`'offset'` or `'cursor'`) and `loadedPageCount` are required. The "Load more" button is replaced by
  pagination.

Changes in behaviour:

- **GraphQL errors (11.0):** a GraphQL response with errors and no data (e.g. access denied) is now a query error instead of
  successful `null` data. This also applies to your own endpoints that use the GraphQL base query: handle `error` where you
  checked for `data === null`.
- **GraphQL sign out (11.0):** a `not_authenticated` error that orchestrator-core returns with HTTP 200 now signs the user out.
- **Subscriptions list (11.0):** the list uses the GraphQL `subscriptions` search instead of the REST search endpoint, and has
  pagination instead of "Load more". `version-compatibility.json` lists no new minimum orchestrator-core version for this:
  check the subscriptions list against your backend.
- **Translations (11.0):** the `search.availability` keys, most `search.page` keys, `common.loadMore` and
  `common.searchModalText` are removed. `main.processStatusBadge`, `common.totalRecords` and
  `common.disabledInsufficientRights` are new: add them if you maintain a complete locale of your own.
- **Labels and layout (11.0):** the "Scheduled tasks" metadata tab and menu item are renamed to "Schedules". The header badges
  have a new layout and include a badge for failed workflows. The search info icon is removed from `WfoAdvancedTable`.
- **Agent chat (11.0):** setting the new optional `orchestratorAgentUrl` in your `OrchestratorConfig` shows the WFO agent chat
  popup on every page. Nothing changes when it is not set.

## orchestrator-ui-components 10.x (EUI 122, Next.js 16)

Upgrading from `@orchestrator-ui/orchestrator-ui-components` 8.x to 10.x requires changes in apps based on this example. See
[update-instructions.md](update-instructions.md) for the upgrade steps.

Required versions:

| Package / tool                | Old        | New        |
| ----------------------------- | ---------- | ---------- |
| Node.js                       | 18         | >= 20.9    |
| `@elastic/eui`                | `^113.0.0` | `^122.1.0` |
| `next`                        | `^15`      | `^16`      |
| `next-intl`                   | `^3`       | `^4`       |
| `pydantic-forms` (transitive) | 3.x        | 4.x        |

Changes that can affect your own code:

- **Removed exports (9.0):** `WfoSearchPocPage`, `PATH_SUBSCRIPTIONS_BETA`, the GraphQL based `WfoSubscriptionsList`,
  `mapGraphQlSubscriptionsResultToSubscriptionListItems`, `mapGraphQlSubscriptionsResultToPageInfo`, the
  `useGetSubscriptionSummaryListQuery` hook and related summary types, mappers and query variables. `SubscriptionListItem` no
  longer has a `customerId` field.
- **Subscription list URLs (9.0):** links should use the `activeTab`, `queryString` and `filterString` (CEL) parameters;
  `sortBy`, `page` and `pageSize` are no longer read.
- **Form payloads (10.0):** pydantic-forms 4 also submits properties without a default or with `null` as default. Set
  `pydanticFormsLegacyNullHandling: true` in your `OrchestratorConfig` to restore the previous behaviour.
- **EUI 122 (10.0):** many design tokens and icon names changed. Tokens fail type checking, but icon names are plain strings:
  check icons visually.
- **Next.js 16:** `next build` uses Turbopack and fails when `next.config.js` contains a custom `webpack` function (migrate it or
  build with `--webpack`). `publicRuntimeConfig`/`serverRuntimeConfig` are removed. See the
  [Next.js 16 upgrade guide](https://nextjs.org/docs/app/guides/upgrading/version-16).
- **Module resolution:** `@orchestrator-ui/tsconfig` now uses `moduleResolution: "bundler"`, so deep imports must match a
  package's `exports`, e.g. `next-auth/providers/oauth` instead of `next-auth/providers`.
- **Workflow user guides (9.0.1):** require orchestrator-core >= 5.5.0.
- **Theme (10.1):** the theme toggle now has an automatic mode that follows the OS. Saved light/dark choices are reset to auto.
- **HTTP 403 (10.1):** a 403 from the REST API no longer signs the user out; only a 401 does.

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
