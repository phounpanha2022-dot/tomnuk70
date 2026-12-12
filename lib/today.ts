/** Today's date in Cambodia (YYYY-MM-DD), the date expiry and licence checks are judged against. */
export const todayInCambodia = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Phnom_Penh" }).format(new Date());
