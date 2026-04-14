import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Dataset Audit',
};

export default function DatasetLayout({ children }: { children: React.ReactNode }) {
  return children;
}
