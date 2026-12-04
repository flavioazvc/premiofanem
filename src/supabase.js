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

async function fetchTable(table, query) {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${query}`, {
    headers: { ...headers, Accept: 'application/json' },
    cache: 'no-store',
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`${table}: ${response.status} ${detail}`);
  }
  return response.json();
}

export async function loadVotingData() {
  const [departmentRows, employeeRows] = await Promise.all([
    fetchTable('departments', 'select=id,name&active=eq.true&order=name.asc'),
    fetchTable('employees', 'select=id,full_name,department_id,photo_url&active=eq.true&order=full_name.asc'),
  ]);
  const namesById = new Map(departmentRows.map((department) => [department.id, department.name]));
  return {
    departments: departmentRows.map((department) => department.name).sort((a, b) => a.localeCompare(b, 'pt-BR')),
    employees: employeeRows
      .map((employee) => ({
        id: employee.id,
        name: employee.full_name,
        department: namesById.get(employee.department_id) || '',
        photo: employee.photo_url || '',
      }))
      .filter((employee) => employee.department)
      .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
  };
}

export async function submitAnonymousBallot(voterId, votes) {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/submit_anonymous_ballot`, {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ p_voter_id: voterId, p_votes: votes }),
    cache: 'no-store',
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `submit_anonymous_ballot: ${response.status}`);
  }
  return response.json();
}

export async function fetchAdminDashboard(password) {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/get_admin_dashboard`, {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ p_password: password }),
    cache: 'no-store',
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `get_admin_dashboard: ${response.status}`);
  }
  return response.json();
}

export { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY };
