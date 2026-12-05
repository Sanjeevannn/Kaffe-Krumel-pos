export const env = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000/api',
  branchId: import.meta.env.VITE_POS_BRANCH_ID
    ? Number(import.meta.env.VITE_POS_BRANCH_ID)
    : null,
} as const
