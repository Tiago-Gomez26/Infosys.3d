import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const RAW_SUPABASE_URL = 'https://gxrrasjcvfkqggzronbi.supabase.co';
const RAW_SUPABASE_ANON_KEY = 'sb_publishable_EEWdwCt-U5Bx03zjaFWk9A_6WiRaHib';

function normalizarSupabaseUrl(url) {
    if (typeof url !== 'string' || !url.trim()) {
        throw new Error('La URL de Supabase no está configurada.');
    }

    return url
        .trim()
        .replace(/\/rest\/v1\/?$/i, '')
        .replace(/\/+$/, '');
}

function validarClavePublica(key) {
    if (typeof key !== 'string' || !key.trim()) {
        throw new Error('La clave pública de Supabase no está configurada.');
    }
    return key.trim();
}

export const SUPABASE_URL = normalizarSupabaseUrl(RAW_SUPABASE_URL);
export const SUPABASE_ANON_KEY = validarClavePublica(RAW_SUPABASE_ANON_KEY);
export const BUCKET_PRODUCTOS = 'productos-infosys';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
    }
});

/**
 * Verifica si el usuario autenticado actual figura en admin_usuarios.
 * La autorización real sigue estando reforzada por RLS en PostgreSQL.
 */
export async function usuarioEsAdmin(userId) {
    if (!userId) return false;

    try {
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        if (sessionError || !session?.user || session.user.id !== userId) {
            return false;
        }

        const { data, error } = await supabase
            .from('admin_usuarios')
            .select('user_id')
            .eq('user_id', userId)
            .maybeSingle();

        if (error) {
            console.error('Error al verificar rol de administrador:', error);
            return false;
        }

        return Boolean(data?.user_id);
    } catch (err) {
        console.error('Error inesperado al validar permisos de administrador:', err);
        return false;
    }
}