import React from 'react';

import { EuiText } from '@elastic/eui';

import { useGetTeamMembersQuery } from '@/configuration/customApis';

// Example component that uses the endpoint of the custom api defined in
// `configuration/customApis.ts`. It is not used on a page yet; render it in a
// page, for example `pages/reports.tsx`, once the url of the custom api points
// to a running service.
export const TeamMembers = () => {
    // The hook returns the usual RTK Query state
    const { data, isLoading, isError } = useGetTeamMembersQuery();

    if (isLoading) return <EuiText>Loading...</EuiText>;
    if (isError || !data) return <EuiText>Could not load the team</EuiText>;

    return (
        <ul>
            {data.map(({ id, name, role }) => (
                <li key={id}>
                    {name} ({role})
                </li>
            ))}
        </ul>
    );
};
