import { createClient } from '@supabase/supabase-js';

const supabaseUrl = "https://pwdebcvctjbaskgbbvbc.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB3ZGViY3ZjdGpiYXNrZ2JidmJjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc4ODgxNzYsImV4cCI6MjExMzQ2NDE3Nn0.ZbR6qfBzPNz0f2wzjY6lYIn1KavC5crsnyjFNKqQM5I"
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
