import { getUncachableStripeClient } from './stripeClient';

async function createProducts() {
  const stripe = await getUncachableStripeClient();

  const existingProducts = await stripe.products.search({ query: "name:'Maktoub Premium'" });
  if (existingProducts.data.length > 0) {
    console.log('Maktoub Premium already exists');
    return;
  }

  const product = await stripe.products.create({
    name: 'Maktoub Premium',
    description: 'Unbegrenzte Swipes, sehe wer dich geliked hat, Super-Likes und mehr',
    metadata: {
      app: 'maktoub',
      type: 'subscription'
    }
  });

  const monthlyPrice = await stripe.prices.create({
    product: product.id,
    unit_amount: 1499,
    currency: 'eur',
    recurring: { interval: 'month' },
    metadata: { plan: 'monthly' }
  });

  const yearlyPrice = await stripe.prices.create({
    product: product.id,
    unit_amount: 9999,
    currency: 'eur',
    recurring: { interval: 'year' },
    metadata: { plan: 'yearly' }
  });

  console.log('Created Maktoub Premium:', product.id);
  console.log('Monthly price:', monthlyPrice.id);
  console.log('Yearly price:', yearlyPrice.id);
}

createProducts().catch(console.error);
