import React from 'react';

import {
    WfoSummaryCard,
    useWfoSession,
} from '@orchestrator-ui/orchestrator-ui-components';

import { useGetTeamMembersQuery } from '@/configuration/customApis';

// Summary card that shows the team members from the custom api defined in
// `configuration/customApis.ts`. It is added to the start page in
// `pages/_app.tsx` with `summaryCardConfigurationOverride`.
//
// A card is a component of its own, so it can fetch its data. The default
// cards of the library work the same way.
export const TeamMembers = () => {
    // The hook returns the usual RTK Query state
    const { data, isLoading, isFetching } = useGetTeamMembersQuery();

    // Hooks exported by the library can be used directly. `useWfoSession`
    // returns the session of the logged in user, which is also what the
    // library's own start page uses to show the user name. The name is not
    // available when authentication is disabled (`OAUTH2_ACTIVE=false`).
    // Other hooks include useGetSubscriptionListQuery, useGetSubscriptionDetailQuery
    // and useGetTasksQuery for example.
    const { session } = useWfoSession();
    const username = session?.user?.name;

    return (
        <WfoSummaryCard
            headerTitle={username ? `Team of ${username}` : 'My team'}
            headerValue={data?.length ?? 0}
            listTitle="Members"
            listItems={(data ?? []).map(({ name, role }) => ({
                title: name,
                value: role,
            }))}
            // Shows placeholders on the first load, and a small spinner when
            // reloading while data is on screen
            isLoading={isLoading}
            isFetching={isFetching}
        />
    );
};
