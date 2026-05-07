import { Metadata } from 'next';
import { OrgForm } from '@/features/organizations/components/OrgForm';

export const metadata: Metadata = { title: 'Nouvelle Organisation' };

export default function NewOrganizationPage() {
  return (
    <div>
      <OrgForm />
    </div>
  );
}
