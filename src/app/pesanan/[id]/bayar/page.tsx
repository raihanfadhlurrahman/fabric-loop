import { notFound, redirect } from "next/navigation";
import { getSessionUser } from "@/lib/session";
import { getOrderForPayment } from "@/services/order.service";
import { TopAppBar } from "@/components/layout/TopAppBar";
import { BottomNavBar } from "@/components/layout/BottomNavBar";
import { PaymentGatewayClient } from "@/components/features/pesanan/PaymentGatewayClient";

export const dynamic = "force-dynamic";

export default async function OrderPaymentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [{ id }, sessionUser] = await Promise.all([
    params,
    getSessionUser(),
  ]);

  if (!sessionUser) redirect("/akun");

  const result = await getOrderForPayment(id);
  if (!result) notFound();
  if (result.buyerId !== sessionUser.id && sessionUser.role !== "ADMIN") {
    redirect("/pesanan");
  }

  return (
    <div className="min-h-screen flex flex-col">
      <TopAppBar variant="detail" title="Pembayaran Pesanan" />

      <main className="px-4 md:px-6 pb-24 pt-1 flex-1">
        <PaymentGatewayClient order={result.summary} />
      </main>

      <BottomNavBar variant="default" fabColor="mint" />
    </div>
  );
}
