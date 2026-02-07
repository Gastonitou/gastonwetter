import { getStripeSync, getUncachableStripeClient } from './stripeClient';
import { storage } from './storage';

export class WebhookHandlers {
  static async processWebhook(payload: Buffer, signature: string): Promise<void> {
    if (!Buffer.isBuffer(payload)) {
      throw new Error(
        'STRIPE WEBHOOK ERROR: Payload must be a Buffer. ' +
        'Received type: ' + typeof payload + '. ' +
        'This usually means express.json() parsed the body before reaching this handler. ' +
        'FIX: Ensure webhook route is registered BEFORE app.use(express.json()).'
      );
    }

    const sync = await getStripeSync();
    await sync.processWebhook(payload, signature);

    const stripe = await getUncachableStripeClient();
    const event = stripe.webhooks.constructEvent(
      payload,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET || ''
    );

    await WebhookHandlers.handleEvent(event);
  }

  static async handleEvent(event: any): Promise<void> {
    switch (event.type) {
      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const subscription = event.data.object;
        const customerId = subscription.customer;
        const status = subscription.status;
        
        const isPremium = status === 'active' || status === 'trialing';
        
        const users = await storage.getUserByStripeCustomerId(customerId);
        if (users) {
          await storage.updateUserStripeInfo(users.id, {
            stripeSubscriptionId: subscription.id,
            isPremium,
          });
          console.log(`Updated user ${users.id} premium status: ${isPremium}`);
        }
        break;
      }
      case 'customer.subscription.deleted': {
        const subscription = event.data.object;
        const customerId = subscription.customer;
        
        const users = await storage.getUserByStripeCustomerId(customerId);
        if (users) {
          await storage.updateUserStripeInfo(users.id, {
            stripeSubscriptionId: null as any,
            isPremium: false,
          });
          console.log(`Removed premium status for user ${users.id}`);
        }
        break;
      }
    }
  }
}
