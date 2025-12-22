/**
 * Returns the UTC time range for "yesterday"
 *
 * Range:
 *  - startUtc: Yesterday at 00:00:00.000 UTC (inclusive)
 *  - endUtc:   Today at 00:00:00.000 UTC (exclusive)
 *
 * This is safe for analytics, cron jobs, and multi-timezone systems.
 */
export const getYesterdayRange = () => {
  const now = new Date(); // Current moment (internally stored in UTC)

  // Calculate today's start (00:00:00.000) in UTC
  const todayStartUtc = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  );

  // Clone today's UTC start to avoid mutation
  const yesterdayStartUtc = new Date(todayStartUtc);

  // Move back one day in UTC to get yesterday's start
  yesterdayStartUtc.setUTCDate(todayStartUtc.getUTCDate() - 1);

  return {
    startOfDay: yesterdayStartUtc,
    endOfDay: todayStartUtc,
  };
};
