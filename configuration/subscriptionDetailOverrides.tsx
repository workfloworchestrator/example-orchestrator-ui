import React, { ReactNode } from 'react';

import { EuiPanel, EuiText } from '@elastic/eui';
import {
    OrchestratorComponentOverride,
    SubscriptionDetail,
    ValueOverrideConfiguration,
    WfoSubscriptionDetailGeneralConfiguration,
    WfoSubscriptionGeneralSections,
} from '@orchestrator-ui/orchestrator-ui-components';

// Example of the two `subscriptionDetail` options of
// `OrchestratorComponentOverride`. It is passed to `StoreProvider` in
// `pages/_app.tsx`.

// `valueOverrides` changes how a single field is rendered in the product
// block tables of the subscription detail page.
//
// The key is the name of the field as it is stored on the product block
// (`field`, snake_case). Every field without an entry is rendered as usual.
// Each function receives the field and its value, plus all the fields of the
// same product block, and returns what to render instead.
const valueOverrides: ValueOverrideConfiguration = {
    // Show a subscription id as a link to that subscription
    portMode: (fieldValue): ReactNode => {
        console.log('fieldValue', fieldValue)
        return (
            <div>PORTMODE OVERRIDE</div>
        )
    },

    // Use the other fields of the block, for example to combine two values
    portName: (fieldValue, allFieldValues): ReactNode => {
        const speed = allFieldValues.find(
            ({ field }) => field === 'port_speed',
        );

        return speed
            ? `${fieldValue.value} (${speed.value} Mbit/s)`
            : fieldValue.value;
    },
};

// `generalSectionConfigurationOverride` changes the sections on the General
// tab of the subscription detail page.
//
// It receives the default sections and the subscription, and returns the
// sections to render. Every section has a unique `id` and a `node`. The
// default ids are in the `WfoSubscriptionGeneralSections` enum. Some default
// sections are absent when there is nothing to show (for example, metadata
// and fixed inputs), so don't depend on a fixed list.
const generalSectionConfigurationOverride = (
    defaultSections: WfoSubscriptionDetailGeneralConfiguration[],
    subscriptionDetail: SubscriptionDetail,
): WfoSubscriptionDetailGeneralConfiguration[] => {
    // 1. Remove a section
    const sections = defaultSections.filter(
        ({ id }) => id !== WfoSubscriptionGeneralSections.BLOCK_TITLE_METADATA,
    );

    // 2. Add your own section. The `id` has to be unique, it is used as the key
    const noteSection: WfoSubscriptionDetailGeneralConfiguration = {
        id: 'ownNoteSection',
        node: (
            <EuiPanel hasShadow={false} hasBorder>
                <EuiText size="s">
                    <h4>Notes</h4>
                    <p>{subscriptionDetail.note || 'No note available'}</p>
                </EuiText>
            </EuiPanel>
        ),
    };

    // 3. Put it first. Use [...sections, noteSection] to put it last instead.
    return [noteSection, ...sections];
};

export const subscriptionDetailOverride: OrchestratorComponentOverride['subscriptionDetail'] =
    {
        valueOverrides,
        generalSectionConfigurationOverride,
    };
