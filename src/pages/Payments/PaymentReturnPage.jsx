import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CircleCheck, Clock3, CircleAlert } from 'lucide-react';
import { useShop } from '@/hooks/ShopContext';
import { useAuth } from '@/hooks/AuthContext';
import { accountClient } from '@/lib/http/accountClient';

export default function PaymentReturnPage() {
  const [params] = useSearchParams();
  const orderId = params.get('orderId') || '';
  const { user } = useAuth();
  const { clearCart } = useShop();
  const [state, setState] = useState({ loading: true, data: null, error: '' });
  useEffect(() => {
    let active = true;
    if (!orderId || !user) return () => { active = false; };
    accountClient.verifyCashfreePayment(orderId)
      .then((data) => {
        if (!active) return;
        if (['paid', 'paid_test'].includes(data.status)) clearCart(user.id);
        setState({ loading: false, data, error: '' });
      })
      .catch((error) => { if (active) setState({ loading: false, data: null, error: error.message }); });
    return () => { active = false; };
  }, [orderId, user, clearCart]);
  const needsSignIn = !user || !orderId;
  const testPaid = state.data?.status === 'paid_test';
  const paid = state.data?.status === 'paid' || testPaid;
  const review = state.data?.status === 'paid_review';
  return <main className="mx-auto grid min-h-[55vh] max-w-3xl place-items-center px-5 py-16"><section className="w-full rounded-2xl border border-product-border bg-paper p-8 text-center shadow-sm">
    {state.loading && !needsSignIn ? <Clock3 className="mx-auto text-brand-red" size={38} /> : paid ? <CircleCheck className="mx-auto text-green-700" size={38} /> : <CircleAlert className="mx-auto text-brand-red" size={38} />}
    <h1 className="mt-4 font-dm-text text-3xl text-ink">{needsSignIn ? 'Sign in to view payment status' : state.loading ? 'Checking your payment' : paid ? 'Payment confirmed' : review ? 'Payment received, review in progress' : 'Payment not confirmed yet'}</h1>
    <p className="mx-auto mt-3 max-w-xl text-body">{needsSignIn ? 'Please sign in to check this order.' : state.loading ? 'We are verifying the payment directly with Cashfree.' : state.error || (testPaid ? `Sandbox test payment for order ${state.data.orderNumber} succeeded. This order will not be shipped and is excluded from real revenue.` : paid ? `Order ${state.data.orderNumber} is paid.` : review ? 'Your payment needs a quick support review. Please do not pay again.' : 'Your order remains available in your account. Check its status before retrying.')}</p>
    <div className="mt-6 flex flex-wrap justify-center gap-3"><Link className="rounded-full bg-action-red px-5 py-3 font-semibold text-white" to="/profile">View my orders</Link><Link className="rounded-full border border-product-border px-5 py-3 font-semibold text-ink" to="/shop">Continue shopping</Link></div>
  </section></main>;
}
