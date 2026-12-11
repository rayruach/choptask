export const MEAL_PRICE_MIN = 500;
export const PLATFORM_FEE_RATE = 0.30; // 30% added ON TOP — paid by the poster, never touches the doer

export function platformFee(rewardPerPerson: number): number {
  return Math.round(rewardPerPerson * PLATFORM_FEE_RATE);
}

// Doer always receives the full reward — cash payout = 100% of reward value
export function cashPayout(rewardPerPerson: number): number {
  return rewardPerPerson;
}

export const COMPANY = "CEDEED INNOVATIONS LTD";
export const COMPANY_ADDRESS = "11 Ogidi Street, River Valley Estate, Ojudu, Berger, Lagos State, Nigeria";
export const SUPPORT_EMAIL = "choptask@gmail.com";
export const SUPPORT_PHONE = "08160760476";
export const SUPPORT_PHONE_INTL = "2348160760476";
