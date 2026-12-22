import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CircleAlert, CircleCheck, Clock3 } from 'lucide-react';
import { useShop } from '@/hooks/ShopContext';
import { useAuth } from '@/hooks/AuthContext';
import { accountClient } from '@/lib/http/accountClient';

export default function PaymentReturnPage() {
  const [params] = useSearchParams();
  const orderId = params.get('orderId') || '';
  const { user, checking: authChecking } = useAuth();
  const { clearCart } = useShop();
  const [state, setState] = useState({ loading: true, data: null, error: '' });
  const verification = useRef(null);
  const userId = user?.id || '';

  useEffect(() => {
    let active = true;
    if (!orderId || authChecking || !userId) return () => { active = false; };

    const key = `${userId}:${orderId}`;
    if (verification.current?.key !== key) {
      verification.current = {
        key,
        promise: accountClient.verifyCashfreePayment(orderId),
      };
    }
    verification.current.promise
      .then((data) => {
        if (!active) return;
        if (data.status === 'paid') clearCart(userId);
        setState({ orderId, loading: false, data, error: '' });
      })
      .catch(async (error) => {
        if (!active) return;
        if (error.status === 429) {
          try {
            const order = await accountClient.paymentStatus(orderId);
            if (!active) return;
            const paymentStatus = String(order.paymentStatus || '').toLowerCase();
            const status = paymentStatus === 'paid'
              ? order.reconciliationStatus === 'Review' ? 'paid_review' : 'paid'
              : ['failed', 'expired', 'cancelled'].includes(paymentStatus)
                ? paymentStatus
                : 'pending';
            if (status === 'paid') clearCart(userId);
            setState({
              orderId,
              loading: false,
              data: { ...order, status },
              error: '',
            });
            return;
          } catch {
            // Keep the payment unconfirmed if the authoritative order record
            // cannot be read; never translate a rate limit into payment failure.
          }
        }
        setState({
          orderId,
          loading: false,
          data: null,
          error: error.status === 429
            ? 'Your payment return is being checked. Please check your orders shortly and do not pay again.'
            : error.message,
        });
      });
    return () => { active = false; };
  }, [orderId, userId, authChecking, clearCart]);

  const needsSignIn = !authChecking && !user;
  const invalidReturn = !orderId;
  const currentResult = state.orderId === orderId ? state : null;
  const status = currentResult?.data?.status;
  const paid = status === 'paid';
  const review = status === 'paid_review';
  const failed = ['failed', 'expired'].includes(status);
  const cancelled = status === 'cancelled';
  const loading = authChecking || Boolean(orderId && userId && (!currentResult || currentResult.loading));
  const title = needsSignIn
    ? 'Sign in to view your order'
    : invalidReturn
      ? 'Payment status unavailable'
    : loading
      ? 'Checking your payment'
      : paid
        ? 'Order confirmed'
        : review
          ? 'Payment received, review in progress'
          : failed
            ? 'Payment failed'
            : cancelled
              ? 'Payment cancelled'
              : 'Payment not confirmed yet';
  const message = needsSignIn
    ? 'Sign in with the customer account used at checkout to view the verified order status.'
    : invalidReturn
      ? 'The payment return did not include an order reference. Open your account orders to check the latest status.'
    : loading
      ? 'We are checking the payment directly with Cashfree. Please keep this page open.'
      : currentResult?.error || (paid
        ? `Order ${currentResult.data.orderNumber} is confirmed after payment verification.`
        : review
          ? 'Cashfree reported a payment, but it needs a support review. Please do not pay again.'
          : failed
            ? 'Cashfree did not confirm the payment. Your order remains in your account; check its status before trying again.'
            : cancelled
              ? 'The payment was cancelled before confirmation. Your order remains in your account.'
              : 'We have not received final payment confirmation yet. Check your order status before starting another payment.');

  return (
    <main className="mx-auto grid min-h-[55vh] max-w-3xl place-items-center px-5 py-16">
      <section role="status" aria-live="polite" className="w-full rounded-2xl border border-product-border bg-paper p-8 text-center shadow-sm">
        {loading
          ? <Clock3 className="mx-auto text-brand-red" size={38} />
          : paid
            ? <CircleCheck className="mx-auto text-green-700" size={38} />
            : <CircleAlert className="mx-auto text-brand-red" size={38} />}
        <h1 className="mt-4 font-dm-text text-3xl text-ink">{title}</h1>
        <p className="mx-auto mt-3 max-w-xl text-body">{message}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link className="rounded-full bg-action-red px-5 py-3 font-semibold text-white" to={needsSignIn ? '/login?redirect=%2Fprofile' : '/profile'}>
            {needsSignIn ? 'Sign in to view orders' : 'View my orders'}
          </Link>
          <Link className="rounded-full border border-product-border px-5 py-3 font-semibold text-ink" to="/shop">Continue shopping</Link>
        </div>
      </section>
    </main>
  );
}
