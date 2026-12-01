export const serverEnv = {
  get serviceRoleKey() {
    return process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  },
  get opay() {
    return {
      mchId: process.env.OPAY_MCH_ID || "",
      publicKey: process.env.OPAY_PUBLIC_KEY || "",
      privateKey: process.env.OPAY_PRIVATE_KEY || "",
      env: process.env.OPAY_ENV || "sandbox",
    };
  },
  get resendApiKey() {
    return process.env.RESEND_API_KEY || "";
  },
  get ownerEmail() {
    return process.env.OWNER_EMAIL || "";
  },
  get emailFrom() {
    return process.env.EMAIL_FROM || "Zorie Collectibles <onboarding@resend.dev>";
  },
  get dailyEmailBudget() {
    return Number(process.env.DAILY_EMAIL_BUDGET || "50");
  },
  get cronSecret() {
    return process.env.CRON_SECRET || "";
  },
  get siteUrl() {
    return (process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || "https://zoriecollectibles.com").replace(/\/$/, "");
  },
  get paystackSecret() {
    return process.env.PAYSTACK_SECRET_KEY || "";
  },
};
