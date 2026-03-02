
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://nyfhpvieafrsswxzcsjf.supabase.co';
const supabaseKey = 'sb_publishable_314ASMUMCxpYXJlQcANxOg_BwLEk3Vj';

export const supabase = createClient(supabaseUrl, supabaseKey);
