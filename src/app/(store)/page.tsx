import { StorefrontLayout } from '@/components/storefront/StorefrontLayout';
import { getActiveCoupon } from '@/app/actions/coupons';

export default async function StorefrontPage() {
  const activeCoupon = await getActiveCoupon();
  return <StorefrontLayout activeCoupon={activeCoupon} />;
}
