import type { BusinessIntelligenceReadPort } from '@/dashboard/application/ports/out/business-intelligence-read.port';
import type {
  AdviceLocale,
  AdviceScope,
  BusinessAdvice,
  BusinessAdvisorPort,
} from '@/dashboard/application/ports/out/business-advisor.port';
import { prepareAdvisorRequest } from '@/dashboard/application/business-advisor-digest';
import { BusinessAdviceAccessDeniedException } from '@/dashboard/application/exceptions/business-advisor.exception';

export interface GenerateBusinessAdviceInput {
  readonly authenticatedUserId: string;
  readonly tenantId: string;
  readonly days: number;
  readonly endDate?: string;
  readonly leadTimeDays: number;
  readonly targetCoverageDays: number;
  readonly locale: AdviceLocale;
  readonly scope?: AdviceScope;
}

/**
 * Reads the same authorized report the page shows, reduces it to aggregates and asks the advisor.
 * The read port enforces membership and VIEW_REPORTS, so no extra trust is placed in the caller.
 */
export class GenerateBusinessAdviceUseCase {
  constructor(
    private readonly reports: BusinessIntelligenceReadPort,
    private readonly advisor: BusinessAdvisorPort,
  ) {}

  async execute(input: GenerateBusinessAdviceInput): Promise<BusinessAdvice> {
    const scope = input.scope ?? 'summary';
    const report = await this.reports.findForManager(
      input.authenticatedUserId,
      input.tenantId,
      {
        days: input.days,
        ...(input.endDate !== undefined ? { endDate: input.endDate } : {}),
        leadTimeDays: input.leadTimeDays,
        targetCoverageDays: input.targetCoverageDays,
      },
      scope === 'summary' || scope === 'sales' ? { page: 1 } : undefined,
    );
    if (!report) throw new BusinessAdviceAccessDeniedException();
    const { digest, productNames } = prepareAdvisorRequest(report, input.locale, scope);
    const advice = await this.advisor.advise(digest);
    const resolveProducts = (text: string): string =>
      text.replace(
        /\[\[P([1-9]\d*)\]\]/g,
        (token: string, ref: string): string => productNames.get(Number(ref)) ?? token,
      );
    return {
      summary: resolveProducts(advice.summary),
      tips: advice.tips.map((tip): BusinessAdvice['tips'][number] => ({
        category: tip.category,
        title: resolveProducts(tip.title),
        detail: resolveProducts(tip.detail),
      })),
    };
  }
}
