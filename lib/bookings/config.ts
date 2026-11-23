export const SERVICE_TYPES = ["Haircut", "Haircut & Beard"] as const;

export const ADD_ON_TYPES = ["Goatee", "Beard Line-up", "Beard Fade"] as const;

export const STORED_ADD_ON_TYPES = [
  ...ADD_ON_TYPES,
  "Beard Fade / Line-up"
] as const;

export type ServiceType = (typeof SERVICE_TYPES)[number];

export type ActiveAddOnType = (typeof ADD_ON_TYPES)[number];

export type AddOnType = (typeof STORED_ADD_ON_TYPES)[number];

export type PriceInput = {
  addOns: AddOnType[];
  serviceType: ServiceType;
};

export const SERVICE_PRICES: Record<ServiceType, number> = {
  "Haircut": 20,
  "Haircut & Beard": 30
};

export const ADD_ON_PRICES: Record<AddOnType, number> = {
  "Goatee": 5,
  "Beard Line-up": 5,
  "Beard Fade": 5,
  "Beard Fade / Line-up": 10
};

// Online appointments must end by 9 PM. Later times are arranged by text/DM.
export const ONLINE_BOOKING_END_MINUTES = 21 * 60;

export const APPOINTMENT_SLOT_MINUTES = 60;

export function calculateBookingPrice({
  addOns,
  serviceType
}: PriceInput): number {
  const addOnTotal = addOns.reduce(
    (total, addOn) => total + ADD_ON_PRICES[addOn],
    0
  );

  return SERVICE_PRICES[serviceType] + addOnTotal;
}

export function formatPrice(price: number): string {
  return `$${price}`;
}
