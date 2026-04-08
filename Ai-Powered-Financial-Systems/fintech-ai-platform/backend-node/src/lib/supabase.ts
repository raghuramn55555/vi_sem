import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL || "https://your-project-url.supabase.co";
const supabaseKey = process.env.SUPABASE_ANON_KEY || "your-anon-or-service-role-key";

// Using the service_role key is recommended on the backend to bypass RLS,
// ensuring the Node Gateway can read/write everything safely behind our custom JWT.
export const supabase = createClient(supabaseUrl, supabaseKey);
