const SUPABASE_URL = 'https://jqjbmbxdmrwysnlyhtkz.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_Aq3LA5R97ORPi9j0tkXQ3g_Nj1rMZoN';

const headers = {
  apikey: SUPABASE_PUBLISHABLE_KEY,
  Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
};

export async function checkSupabaseConnection() {
  try {
    const response = await fetch(`${SUPABASE_URL}/auth/v1/settings`, {
      headers,
      cache: 'no-store',
    });
    return response.ok;
  } catch {
    return false;
  }
}

export { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY };
