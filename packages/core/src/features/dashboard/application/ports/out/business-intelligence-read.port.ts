import type {
  BusinessIntelligenceReport,
  IntelligenceQuery,
} from '@/dashboard/domain/business-intelligence';
import type { CustomerActivitySelection } from '@/dashboard/domain/customer-activity';

export interface BusinessIntelligenceReadPort {
  findForManager(
    userId: string,
    tenantId: string,
    query: IntelligenceQuery,
    customers?: CustomerActivitySelection,
  ): Promise<BusinessIntelligenceReport | null>;
}
