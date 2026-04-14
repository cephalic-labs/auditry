export default async function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <div className="container mx-auto p-8">
      <h1 className="text-2xl font-bold">Shared Report: {id}</h1>
      <p className="mt-4 text-muted-foreground">This is where the read-only audit report will be rendered.</p>
    </div>
  );
}
