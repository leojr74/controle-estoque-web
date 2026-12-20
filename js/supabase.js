import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://rhfxgbkwatoksxtzqajv.supabase.co";

const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_n-hsF7HpKxecJZEU9m1Wzg_FsIkwgUl";

export const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);