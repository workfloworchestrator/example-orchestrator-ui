import React from 'react';

import {
    PolicyResource,
    WfoPolicyRenderPageFallback,
    WfoSchedulesPage,
} from '@orchestrator-ui/orchestrator-ui-components';

export const ScheduledTasksPage = () => (
    <WfoPolicyRenderPageFallback resource={PolicyResource.NAVIGATION_METADATA}>
        <WfoSchedulesPage />
    </WfoPolicyRenderPageFallback>
);

export default ScheduledTasksPage;
