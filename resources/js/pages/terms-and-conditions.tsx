import type { ReactNode } from 'react';
import { LegalPage } from '@/components/legal/LegalPage';
import { SiteLayout } from '@/layouts/SiteLayout';

function TermsAndConditions() {
    return <LegalPage page="terms" />;
}

TermsAndConditions.layout = (page: ReactNode) => (
    <SiteLayout>{page}</SiteLayout>
);

export default TermsAndConditions;
