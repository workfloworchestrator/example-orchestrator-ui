import React from 'react';

import {
    PolicyResource,
    WfoPolicyRenderPageFallback,
    WfoScheduleFormPage,
} from '@orchestrator-ui/orchestrator-ui-components';

export const ScheduleTasksFormPage = () => (
    <WfoPolicyRenderPageFallback resource={PolicyResource.NAVIGATION_METADATA}>
        <WfoScheduleFormPage />
    </WfoPolicyRenderPageFallback>
);

export default ScheduleTasksFormPage;
