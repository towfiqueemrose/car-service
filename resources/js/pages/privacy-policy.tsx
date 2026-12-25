import type { ReactNode } from 'react';
import { LegalPage } from '@/components/legal/LegalPage';
import { SiteLayout } from '@/layouts/SiteLayout';

function PrivacyPolicy() {
    return <LegalPage page="privacy" />;
}

PrivacyPolicy.layout = (page: ReactNode) => <SiteLayout>{page}</SiteLayout>;

export default PrivacyPolicy;
