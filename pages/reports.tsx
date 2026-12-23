import React from 'react';

import { EuiText } from '@elastic/eui';

// Next.js turns every file in `pages/` into a route, so this page is served
// at `/reports`. It is linked from the side menu in `pages/_app.tsx`.
// Components are exported from the component library, so you can combine them
// with your own markup to build a page.
export default function ReportsPage() {
    return (
        <EuiText>
            <h1>Reports</h1>
            <p>This is a custom page that is not part of the library.</p>
        </EuiText>
    );
}
