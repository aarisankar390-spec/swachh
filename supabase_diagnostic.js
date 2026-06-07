const { createClient } = require("@supabase/supabase-js");

const SUPABASE_URL = "https://ffjdkefyrhalojcjxisx.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZmamRrZWZ5cmhhbG9qY2p4aXN4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA3ODM4ODUsImV4cCI6MjA5NjM1OTg4NX0.-kP3u809qTegdDNroa89sR9O1rsjj6bvEfeUs7pEdWY";

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function testConnection() {
  console.log("Checking Supabase tables...");
  
  // 1. Check users table
  const { data: users, error: usersError } = await supabase
    .from("users")
    .select("*")
    .limit(1);

  if (usersError) {
    console.error("❌ Error querying 'users' table:", usersError.message);
  } else {
    console.log("✅ 'users' table exists. Sample row count:", users.length);
  }

  // 2. Check complaints table
  const { data: complaints, error: complaintsError } = await supabase
    .from("complaints")
    .select("*")
    .limit(1);

  if (complaintsError) {
    console.error("❌ Error querying 'complaints' table:", complaintsError.message);
  } else {
    console.log("✅ 'complaints' table exists. Sample row count:", complaints.length);
  }
}

testConnection();
