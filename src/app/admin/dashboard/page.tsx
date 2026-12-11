import { GscSection } from "@/components/admin/gsc/section";

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  const { range } = await searchParams;
  return <GscSection range={range} />;
}
