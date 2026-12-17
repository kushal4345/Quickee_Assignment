/**
 * Computes estimated delivery date by adding `transitDays` excluding Sundays
 * (orbital ground couriers do not dispatch on Sundays).
 */
export function getEstimatedDeliveryDate(
  orderDate: Date = new Date(),
  transitDays: number = 4,
): Date {
  const date = new Date(orderDate.getTime());
  let remaining = Math.max(1, Math.round(transitDays));

  while (remaining > 0) {
    date.setDate(date.getDate() + 1);
    if (date.getDay() !== 0) {
      remaining -= 1;
    }
  }

  return date;
}

export function formatDeliveryDate(date: Date): string {
  return date.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

export function generateOrderId(): string {
  const year = new Date().getFullYear();
  const suffix = Math.floor(100000 + Math.random() * 900000);
  return `QK-${year}-${suffix}`;
}
