# Stripe Payment Integration - Implementation Guide

## Current Status
- ✅ Stripe environment variables configured (STRIPE_SECRET_KEY, VITE_STRIPE_PUBLISHABLE_KEY, STRIPE_WEBHOOK_SECRET)
- ✅ Test sandbox created (needs claiming at https://dashboard.stripe.com/claim_sandbox/)
- ✅ StripeCheckout page created and connected to backend
- ⏳ Payment workflow implementation in progress

### Current production-boundary note

The current Streama source verifies Stripe webhook signatures before handling provider events. Automated regression coverage verifies signed `payment_intent.payment_failed` and `checkout.session.expired` routing, account/payment matching, pending-to-failed idempotency, notification privacy, and recipient-only realtime invalidation. The provider sandbox and live-account checklist below remain owner-managed validation gates because they require an authenticated Stripe account and real provider webhook delivery; they must not be marked complete from source tests alone.

## Implementation Checklist

### 1. Database Schema (COMPLETED)
- ✅ Users table with stripe_customer_id
- ✅ Subscriptions table with stripe_subscription_id
- ✅ Payments table with stripe_payment_intent_id

### 2. Backend Implementation

#### Create Stripe Router
```typescript
// server/routers/stripe.ts
import { publicProcedure, protectedProcedure, router } from '../_core/trpc';
import { stripe } from '../_core/stripe';

export const stripeRouter = router({
  // Create checkout session
  createCheckoutSession: protectedProcedure
    .input(z.object({
      priceId: z.string(),
      quantity: z.number().default(1),
    }))
    .mutation(async ({ ctx, input }) => {
      const session = await stripe.checkout.sessions.create({
        customer_email: ctx.user.email,
        payment_method_types: ['card'],
        line_items: [
          {
            price: input.priceId,
            quantity: input.quantity,
          },
        ],
        mode: 'subscription',
        success_url: `${ctx.req.headers.origin}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${ctx.req.headers.origin}/checkout`,
        client_reference_id: ctx.user.id.toString(),
        metadata: {
          user_id: ctx.user.id.toString(),
          customer_email: ctx.user.email,
          customer_name: ctx.user.name,
        },
      });
      return { url: session.url };
    }),

  // Get checkout session
  getCheckoutSession: publicProcedure
    .input(z.object({ sessionId: z.string() }))
    .query(async ({ input }) => {
      const session = await stripe.checkout.sessions.retrieve(input.sessionId);
      return session;
    }),

  // Get payment methods
  getPaymentMethods: protectedProcedure
    .query(async ({ ctx }) => {
      const customer = await stripe.customers.retrieve(ctx.user.stripe_customer_id);
      const paymentMethods = await stripe.customers.listPaymentMethods(
        ctx.user.stripe_customer_id
      );
      return paymentMethods.data;
    }),
});
```

#### Create Webhook Handler
```typescript
// server/webhooks/stripe.ts
import { stripe } from '../_core/stripe';

export async function handleStripeWebhook(req: Request) {
  const sig = req.headers.get('stripe-signature');
  const body = await req.text();

  let event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (error) {
    return { error: 'Invalid signature' };
  }

  // Handle test events
  if (event.id.startsWith('evt_test_')) {
    console.log('[Webhook] Test event detected');
    return { verified: true };
  }

  // Handle events
  switch (event.type) {
    case 'checkout.session.completed':
      // Update subscription in database
      break;
    case 'customer.subscription.updated':
      // Update subscription status
      break;
    case 'customer.subscription.deleted':
      // Handle cancellation
      break;
    case 'payment_intent.succeeded':
      // Handle successful payment
      break;
  }

  return { received: true };
}
```

### 3. Frontend Implementation

#### Update Checkout Page
```typescript
// client/src/pages/Checkout.tsx
import { useState } from 'react';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';

export default function Checkout() {
  const [selectedPlan, setSelectedPlan] = useState<string>('price_monthly');
  const createCheckout = trpc.stripe.createCheckoutSession.useMutation();

  const handleCheckout = async () => {
    try {
      const { url } = await createCheckout.mutateAsync({
        priceId: selectedPlan,
      });
      if (url) {
        window.open(url, '_blank');
      }
    } catch (error) {
      toast.error('Failed to create checkout session');
    }
  };

  return (
    <div>
      {/* Pricing plans */}
      <button onClick={handleCheckout} disabled={createCheckout.isPending}>
        {createCheckout.isPending ? 'Processing...' : 'Subscribe Now'}
      </button>
    </div>
  );
}
```

#### Handle Payment Success
```typescript
// client/src/pages/PaymentSuccess.tsx
import { useEffect } from 'react';
import { useSearchParams } from 'wouter';
import { trpc } from '@/lib/trpc';

export default function PaymentSuccess() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id');
  
  const { data: session } = trpc.stripe.getCheckoutSession.useQuery(
    { sessionId: sessionId || '' },
    { enabled: !!sessionId }
  );

  useEffect(() => {
    if (session?.payment_status === 'paid') {
      // Update user subscription status
      console.log('Payment successful!');
    }
  }, [session]);

  return (
    <div className="text-center">
      <h1>Payment Successful!</h1>
      <p>Thank you for your subscription</p>
    </div>
  );
}
```

### 4. Testing Checklist

- [ ] Test checkout flow with test card 4242 4242 4242 4242
- [ ] Verify webhook events are received
- [ ] Test subscription creation
- [ ] Test subscription cancellation
- [ ] Test payment failure handling
- [ ] Verify database updates on successful payment

### 5. Deployment Checklist

- [ ] Claim Stripe sandbox at https://dashboard.stripe.com/claim_sandbox/
- [ ] Verify webhook endpoint is registered
- [ ] Test with live keys after KYC verification
- [ ] Set up monitoring for failed payments
- [ ] Configure email notifications

## Key Integration Points

1. **Database**: Users ← → Stripe Customers
2. **Checkout**: Frontend → Stripe Session → Backend Webhook
3. **Subscriptions**: Stripe → Webhook → Database
4. **Payments**: Stripe → Analytics Dashboard

## Environment Variables

```
STRIPE_SECRET_KEY=sk_test_...
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

## Support

For issues, check:
1. Stripe Dashboard → Developers → Webhooks (event delivery)
2. Browser Console (client-side errors)
3. Server logs (backend errors)
4. Database (subscription status)

---

## ⚠️ PROPRIETARY AND CONFIDENTIAL

**This documentation is part of MusicStream (Streama), which is the sole and exclusive property of Zachary Lafontaine.**

All code, features, files, and intellectual property are proprietary and confidential. Unauthorized access, use, modification, reproduction, or distribution is strictly prohibited.

**© 2026 Zachary Lafontaine. All rights reserved.**

For licensing inquiries, contact: zlafont95@gmail.com

---
