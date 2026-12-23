import React, { ReactElement, useEffect, useState } from 'react';

import _ from 'lodash';
import { SessionProvider } from 'next-auth/react';
import { NextAdapter } from 'next-query-params';
import App, { AppContext, AppProps } from 'next/app';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { QueryParamProvider } from 'use-query-params';

import {
    EuiProvider,
    EuiSideNavItemType,
    EuiThemeColorMode,
} from '@elastic/eui';
import {
    ColorModes,
    ConfirmationDialogContextWrapper,
    OrchestratorComponentOverride,
    OrchestratorConfig,
    OrchestratorConfigProvider,
    StoreProvider,
    WfoAuth,
    WfoErrorBoundary,
    WfoErrorMonitoring,
    WfoErrorMonitoringProvider,
    WfoLogoSpinner,
    WfoMenuItemLink,
    WfoPageTemplate,
    WfoToastsList,
    emptyOrchestratorConfig,
    wfoThemeModifications,
} from '@orchestrator-ui/orchestrator-ui-components';

import { getAppLogo } from '@/components/AppLogo/AppLogo';
import { TeamMembers } from '@/components/TeamMembers/TeamMembers';
import { getInitialOrchestratorConfig } from '@/configuration';
import { componentMatcherExtender } from '@/configuration/componentMatchers';
import { customApis } from '@/configuration/customApis';
import { subscriptionDetailOverride } from '@/configuration/subscriptionDetailOverrides';
import { TranslationsProvider } from '@/translations/translationsProvider';

import '../font/inter.css';

type AppOwnProps = { orchestratorConfig: OrchestratorConfig };

const PATH_REPORTS = '/reports';

// Called by WfoStartPage with the default summary cards. The list you return
// is what gets rendered: filter to remove cards, reorder to change the order
// and append to add your own.
const summaryCardConfigurationOverride = (
    defaultCards: ReactElement[],
): ReactElement[] => {
    // 1. Remove a card. Every default card has a fixed `key`.
    const cards = defaultCards.filter((card) => card.key !== 'products');

    // 2. Add your own card. A card is a component, so it can fetch its own
    //    data, see components/TeamMembers/TeamMembers.tsx. Give every card a
    //    unique `key`, because the key identifies the card in the order saved
    //    in the browser.
    const myCard = <TeamMembers key="myTeamCard" />;

    // 3. Put it first. Use [...cards, myCard] to put it last instead.
    return [myCard, ...cards];
};

const orchestratorComponentOverride: OrchestratorComponentOverride = {
    startPage: { summaryCardConfigurationOverride },
    subscriptionDetail: subscriptionDetailOverride,
};

function CustomApp({ Component, pageProps }: AppProps & AppOwnProps) {
    const { orchestratorConfig } = pageProps;
    const router = useRouter();
    const [orchestratorLoadedConfig, setOrchestratorLoadedConfig] =
        useState<OrchestratorConfig | null>(null);
    const [colorMode, setColorMode] = useState<EuiThemeColorMode>(
        ColorModes.LIGHT,
    );

    // WfoPageTemplate calls this with the default menu items, you
    // can add, remove or reorder items.
    const addMenuItems = (
        defaultMenuItems: EuiSideNavItemType<object>[],
    ): EuiSideNavItemType<object>[] => [
        ...defaultMenuItems,
        {
            // `id` must be unique within the menu
            id: 'reports',
            // Label of the item. Not translated; use your translations if needed
            name: 'Reports',
            // Route of the page in pages/reports.tsx
            href: PATH_REPORTS,
            // `renderItem` controls how the item is drawn
            renderItem: () => (
                <WfoMenuItemLink
                    path={PATH_REPORTS}
                    translationString="REPORTS"
                    isSelected={router.pathname === PATH_REPORTS}
                />
            ),
        },
    ];

    useEffect(() => {
        if (
            orchestratorConfig &&
            !_.isEqual(orchestratorConfig, emptyOrchestratorConfig)
        ) {
            setOrchestratorLoadedConfig(orchestratorConfig);
        }
    }, [orchestratorConfig]);

    const errorMonitoringHandler: WfoErrorMonitoring | undefined = {
        reportError: (error) => console.error(error),
        reportMessage: () => {},
    };

    if (!orchestratorLoadedConfig) return <WfoLogoSpinner />;

    return (
        <WfoErrorBoundary>
            <OrchestratorConfigProvider
                initialOrchestratorConfig={orchestratorLoadedConfig}
            >
                <StoreProvider
                    initialOrchestratorConfig={orchestratorLoadedConfig}
                    orchestratorComponentOverride={
                        orchestratorComponentOverride
                    }
                    customApis={customApis}
                    componentMatcherExtender={componentMatcherExtender}
                >
                    <SessionProvider session={pageProps.session}>
                        <WfoErrorMonitoringProvider
                            errorMonitoringHandler={errorMonitoringHandler}
                        >
                            <WfoAuth>
                                <EuiProvider
                                    colorMode={colorMode}
                                    modify={wfoThemeModifications}
                                >
                                    <TranslationsProvider>
                                        <Head>
                                            <link
                                                rel="icon"
                                                href="/favicon.png"
                                            />
                                            <title>
                                                Welcome to
                                                example-orchestrator-ui!
                                            </title>
                                        </Head>
                                        <main className="app">
                                            <ConfirmationDialogContextWrapper>
                                                <WfoPageTemplate
                                                    getAppLogo={getAppLogo}
                                                    colorMode={colorMode}
                                                    setColorMode={setColorMode}
                                                    overrideMenuItems={
                                                        addMenuItems
                                                    }
                                                >
                                                    <QueryParamProvider
                                                        adapter={NextAdapter}
                                                        options={{
                                                            removeDefaultsFromUrl: false,
                                                            enableBatching: true,
                                                        }}
                                                    >
                                                        <Component
                                                            {...pageProps}
                                                        />
                                                    </QueryParamProvider>
                                                </WfoPageTemplate>
                                                <WfoToastsList />
                                            </ConfirmationDialogContextWrapper>
                                        </main>
                                    </TranslationsProvider>
                                </EuiProvider>
                            </WfoAuth>
                        </WfoErrorMonitoringProvider>
                    </SessionProvider>
                </StoreProvider>
            </OrchestratorConfigProvider>
        </WfoErrorBoundary>
    );
}

CustomApp.getInitialProps = async (context: AppContext) => {
    const isServerside = typeof window === 'undefined';
    const appProps = await App.getInitialProps(context);

    return {
        ...appProps,
        pageProps: {
            ...appProps.pageProps,
            orchestratorConfig: isServerside
                ? getInitialOrchestratorConfig()
                : null,
        },
    };
};

export default CustomApp;
