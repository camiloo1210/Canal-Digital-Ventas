'use client';

import { HorizontalControlRail } from '@/components/ui/horizontal-control-rail';
import * as React from 'react';
import { useTranslations } from 'next-intl';
import type { KiviConnectionReadModel, KiviMessagingStatus } from '@canaldigital/packages/core';
import { INTEGRATIONS_SECTIONS } from '@/features/kivi/components/integrations-sections';
import { KiviConnectionPanel } from '@/features/kivi/components/kivi-connection-panel';
import {
  KiviKnowledgePanel,
  type KiviKnowledgeDocumentView,
} from '@/features/kivi/components/kivi-knowledge-panel';
import { KiviWhatsAppPanel } from '@/features/kivi/components/kivi-whatsapp-panel';
import { KiviNotificationsPanel } from '@/features/kivi/components/kivi-notifications-panel';
import { KiviDeliveriesPanel } from '@/features/kivi/components/kivi-deliveries-panel';
import { cn } from '@/lib/utils';

export type IntegrationSectionId = (typeof INTEGRATIONS_SECTIONS)[number]['id'];

function resolveSectionFromHash(hash: string): IntegrationSectionId | null {
  const id = hash.replace(/^#/, '');
  const match = INTEGRATIONS_SECTIONS.find((section): boolean => section.id === id);
  return match ? match.id : null;
}

export function IntegrationsTabsShell({
  connection,
  knowledge,
  knowledgeAvailable,
  maxDocuments,
  messaging,
  workerEnabled,
  initialSection = 'integration-connection',
}: {
  connection: KiviConnectionReadModel | null;
  knowledge: KiviKnowledgeDocumentView[];
  knowledgeAvailable: boolean;
  maxDocuments: number;
  messaging: KiviMessagingStatus;
  workerEnabled: boolean;
  initialSection?: IntegrationSectionId;
}): React.JSX.Element {
  const nav = useTranslations('IntegrationsNav');
  const [activeId, setActiveId] = React.useState<IntegrationSectionId>(initialSection);
  const tabRefs = React.useRef<Record<string, HTMLButtonElement | null>>({});

  React.useEffect((): (() => void) => {
    const syncFromHash = (): void => {
      const matched = resolveSectionFromHash(window.location.hash);
      if (matched) setActiveId(matched);
    };
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return (): void => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  const selectSection = (id: IntegrationSectionId): void => {
    setActiveId(id);
    if (typeof window !== 'undefined' && window.history?.replaceState) {
      const nextUrl = `${window.location.pathname}${window.location.search}#${id}`;
      window.history.replaceState(null, '', nextUrl);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number): void => {
    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % INTEGRATIONS_SECTIONS.length;
    else if (event.key === 'ArrowLeft')
      nextIndex = (index - 1 + INTEGRATIONS_SECTIONS.length) % INTEGRATIONS_SECTIONS.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = INTEGRATIONS_SECTIONS.length - 1;
    if (nextIndex === null) return;
    event.preventDefault();
    const target = INTEGRATIONS_SECTIONS[nextIndex].id;
    selectSection(target);
    tabRefs.current[target]?.focus();
  };

  const failedDeliveries = (messaging.deliveries ?? []).filter(
    (delivery): boolean => delivery.status === 'failed' || delivery.status === 'unknown',
  ).length;

  return (
    <div className="space-y-6">
      <HorizontalControlRail activeKey={activeId} className="border-b border-border pb-3">
        <div
          role="tablist"
          aria-label={nav('label')}
          className="flex w-max items-center gap-1.5 whitespace-nowrap"
        >
          {INTEGRATIONS_SECTIONS.map((section, index): React.JSX.Element => {
            const active = activeId === section.id;
            return (
              <button
                key={section.id}
                ref={(node): void => {
                  tabRefs.current[section.id] = node;
                }}
                id={`tab-${section.id}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls={section.id}
                tabIndex={active ? 0 : -1}
                onClick={(): void => selectSection(section.id)}
                onKeyDown={(event): void => handleKeyDown(event, index)}
                className={cn(
                  'inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-[13px] sm:px-3.5 sm:text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none',
                  active
                    ? 'bg-foreground text-background'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                <span>{nav(section.labelKey)}</span>
                {section.id === 'integration-knowledge' && knowledgeAvailable && (
                  <span
                    className={cn(
                      'inline-flex items-center rounded-full px-1.5 text-[11px] font-semibold tabular-nums',
                      active
                        ? 'bg-background/20 text-background'
                        : 'bg-muted text-muted-foreground',
                    )}
                  >
                    {knowledge.length}/{maxDocuments}
                  </span>
                )}
                {section.id === 'integration-whatsapp' && messaging.channel === 'connected' && (
                  <span
                    aria-hidden="true"
                    className={cn(
                      'size-2 rounded-full',
                      active ? 'bg-emerald-400' : 'bg-emerald-600 dark:bg-emerald-400',
                    )}
                  />
                )}
                {section.id === 'integration-deliveries' && failedDeliveries > 0 && (
                  <span
                    className={cn(
                      'inline-flex min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold tabular-nums',
                      active
                        ? 'bg-background/20 text-background'
                        : 'bg-destructive/15 text-destructive',
                    )}
                  >
                    {failedDeliveries}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </HorizontalControlRail>

      <div className="max-w-4xl">
        {activeId === 'integration-connection' && (
          <section
            id="integration-connection"
            role="tabpanel"
            aria-labelledby="tab-integration-connection"
          >
            <KiviConnectionPanel connection={connection} />
          </section>
        )}
        {activeId === 'integration-knowledge' && (
          <section
            id="integration-knowledge"
            role="tabpanel"
            aria-labelledby="tab-integration-knowledge"
          >
            <KiviKnowledgePanel
              linked={connection !== null}
              documents={knowledge}
              available={knowledgeAvailable}
              maxDocuments={maxDocuments}
            />
          </section>
        )}
        {activeId === 'integration-whatsapp' && (
          <section
            id="integration-whatsapp"
            role="tabpanel"
            aria-labelledby="tab-integration-whatsapp"
          >
            <KiviWhatsAppPanel
              linked={connection !== null}
              channel={messaging.channel}
              account={messaging.account}
            />
          </section>
        )}
        {activeId === 'integration-notifications' && (
          <section
            id="integration-notifications"
            role="tabpanel"
            aria-labelledby="tab-integration-notifications"
          >
            <KiviNotificationsPanel
              settings={messaging.settings}
              available={messaging.settings !== null}
              workerEnabled={workerEnabled}
              channel={messaging.channel}
            />
          </section>
        )}
        {activeId === 'integration-deliveries' && (
          <section
            id="integration-deliveries"
            role="tabpanel"
            aria-labelledby="tab-integration-deliveries"
          >
            <KiviDeliveriesPanel
              deliveries={messaging.deliveries}
              onReviewSettings={(target): void => selectSection(target)}
            />
          </section>
        )}
      </div>
    </div>
  );
}
