import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Input',
};

export default function AuditLayout({ children }: { children: React.ReactNode }) {
  return children;
}
