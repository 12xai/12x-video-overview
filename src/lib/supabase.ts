import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ouzrnxsruetzqywbfzeg.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im91enJueHNydWV0enF5d2JmemVnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM1MTgwMDksImV4cCI6MjA3OTA5NDAwOX0.Z9p0GF9Ef5snyPwcH8hbs0g90s4CGdnhJ81GRVdfUxc';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
