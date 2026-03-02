import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://boavblxjmjtlizvdpwux.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJvYXZibHhqbWp0bGl6dmRwd3V4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM5Nzg3NzIsImV4cCI6MjA3OTU1NDc3Mn0.X7ndyY9yYY_6KgpVIJ-vM1icSSVY_iD1zo_KajRJ_zk';

export const supabase = createClient(supabaseUrl, supabaseKey);