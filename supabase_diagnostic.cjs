const { createClient } = require("@supabase/supabase-js");
const bcrypt = require("bcryptjs");

const SUPABASE_URL = "https://ffjdkefyrhalojcjxisx.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZmamRrZWZ5cmhhbG9qY2p4aXN4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA3ODM4ODUsImV4cCI6MjA5NjM1OTg4NX0.-kP3u809qTegdDNroa89sR9O1rsjj6bvEfeUs7pEdWY";

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function testSeed() {
  console.log("Starting diagnostic seed...");
  try {
    const { count, error: countError } = await supabase
      .from("users")
      .select("*", { count: "exact", head: true });

    if (countError) {
      console.error("Count query error:", countError);
      return;
    }

    console.log("Current user count from DB:", count);

    const hash = bcrypt.hashSync("yud123", 10);
    const testUser = {
      name: "North Zone Admin",
      email: "north@swachhnet.com",
      password: hash,
      role: "zone_admin",
      zone: "North",
      area: "All"
    };

    console.log("Attempting to insert test user...");
    const { data, error: insertError } = await supabase
      .from("users")
      .insert([testUser])
      .select();

    if (insertError) {
      console.error("❌ Insertion failed:", insertError);
    } else {
      console.log("✅ Insertion succeeded! Inserted user:", data);
    }
  } catch (err) {
    console.error("Unexpected error:", err);
  }
}

testSeed();
