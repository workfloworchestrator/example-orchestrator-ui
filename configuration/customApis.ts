import {
    BaseQueryTypes,
    CustomApiConfig,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

// Example of `customApis`: registering a second backend next to the
// orchestrator. It is passed to `StoreProvider` in `pages/_app.tsx`.

// 1. Register the backend. `apiName` is the name you refer to from a query,
//    `apiBaseUrl` is prepended to the url of every request made for that name.
//    Replace the url with your own service, or read it from an environment
//    variable.
export const customApis: CustomApiConfig[] = [
    { apiName: 'team', apiBaseUrl: 'http://localhost:8081/api' },
];

type TeamMember = { id: string; name: string; role: string };

// Sample data returned when the custom api can't be reached. This keeps the
// example working without a service running on localhost:8081.
const fallbackTeamMembers: TeamMember[] = [
    { id: '1', name: 'Alice', role: 'Network engineer' },
    { id: '2', name: 'Bob', role: 'Operator' },
];

// 2. Add an endpoint to the shared orchestrator API with `injectEndpoints`.
//    The endpoint comes with a generated hook and shares the caching of the
//    built-in endpoints.
const teamApi = orchestratorApi.injectEndpoints({
    endpoints: (build) => ({
        getTeamMembers: build.query<TeamMember[], void>({
            // `queryFn` instead of `query` gives control over the result.
            // We yse that to return results even without a running backend
            queryFn: async (_arg, _api, _extraOptions, baseQuery) => {
                // Relative to the `apiBaseUrl` of the custom api:
                // http://localhost:8081/api/members
                // `baseQuery` uses the `extraOptions` below.
                const result = await baseQuery({ url: '/members' });

                if (result.error) {
                    // Not reachable (or an error response): use sample data
                    console.warn(
                        'Team api not available, using fallback data',
                        result.error,
                    );
                    return { data: fallbackTeamMembers };
                }

                return { data: result.data as TeamMember[] };
            },
            extraOptions: {
                // A plain REST call. The other option is
                // `BaseQueryTypes.graphql`, which is also the default.
                baseQueryType: BaseQueryTypes.fetch,
                // Matches the `apiName` registered above. Without it the
                // request goes to the orchestrator backend instead.
                apiName: 'team',
            },
        }),
    }),
});

// 3. Use the generated hook in a component, see
//    `components/TeamMembers/TeamMembers.tsx`.
export const { useGetTeamMembersQuery } = teamApi;
