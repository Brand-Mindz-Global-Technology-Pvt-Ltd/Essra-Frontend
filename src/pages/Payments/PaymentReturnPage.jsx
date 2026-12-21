import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CircleCheck, Clock3, CircleAlert } from 'lucide-react';
import { useShop } from '@/hooks/ShopContext';
import { useAuth } from '@/hooks/AuthContext';
import { accountClient } from '@/lib/http/accountClient';

export default function PaymentReturnPage() {
  const [params] = useSearchParams();
  const orderId = params.get('orderId') || '';
  const sandboxAttemptId = params.get('sandboxAttemptId') || '';
  const { user } = useAuth();
  const { clearCart } = useShop();
  const [state, setState] = useState({ loading: true, data: null, error: '' });
  useEffect(() => {
    let active = true;
    if ((!orderId && !sandboxAttemptId) || !user) return () => { active = false; };
    const verify = sandboxAttemptId
      ? accountClient.verifySandboxCheckout(sandboxAttemptId)
      : accountClient.verifyCashfreePayment(orderId);
    verify
      .then((data) => {
        if (!active) return;
        if (data.status === 'paid' && !sandboxAttemptId) clearCart(user.id);
        setState({ loading: false, data, error: '' });
      })
      .catch((error) => { if (active) setState({ loading: false, data: null, error: error.message }); });
    return () => { active = false; };
  }, [orderId, sandboxAttemptId, user, clearCart]);
  const needsSignIn = !user || (!orderId && !sandboxAttemptId);
  const paid = state.data?.status === 'paid';
  const review = state.data?.status === 'paid_review';
  return <main className="mx-auto grid min-h-[55vh] max-w-3xl place-items-center px-5 py-16"><section className="w-full rounded-2xl border border-product-border bg-paper p-8 text-center shadow-sm">
    {state.loading && !needsSignIn ? <Clock3 className="mx-auto text-brand-red" size={38} /> : paid ? <CircleCheck className="mx-auto text-green-700" size={38} /> : <CircleAlert className="mx-auto text-brand-red" size={38} />}
    <h1 className="mt-4 font-dm-text text-3xl text-ink">{needsSignIn ? 'Sign in to view payment status' : state.loading ? 'Checking your payment' : paid ? 'Payment confirmed' : review ? 'Payment received, review in progress' : 'Payment not confirmed yet'}</h1>
    <p className="mx-auto mt-3 max-w-xl text-body">{needsSignIn ? 'Please sign in to check this payment.' : state.loading ? 'We are verifying the payment directly with Cashfree.' : state.error || (paid && sandboxAttemptId ? `Test payment ${state.data.orderNumber} was verified. No customer order or shipment was created.` : paid ? `Order ${state.data.orderNumber} is paid.` : review ? 'This payment needs a quick support review. Please do not pay again.' : sandboxAttemptId ? 'The test payment is not confirmed yet. Your cart remains available; check the payment status before retrying.' : 'Your order remains available in your account. Check its status before retrying.')}</p>
    <div className="mt-6 flex flex-wrap justify-center gap-3">{!sandboxAttemptId && <Link className="rounded-full bg-action-red px-5 py-3 font-semibold text-white" to="/profile">View my orders</Link>}<Link className="rounded-full border border-product-border px-5 py-3 font-semibold text-ink" to={sandboxAttemptId ? '/?view=checkout' : '/shop'}>{sandboxAttemptId ? 'Return to checkout' : 'Continue shopping'}</Link></div>
  </section></main>;
}
