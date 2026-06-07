import { createClient } from "@supabase/supabase-js";
import bcrypt from "bcryptjs";
import { SUPABASE_URL, SUPABASE_KEY } from "../config";

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

export async function seedUsers() {
  try {
    const { count, error } = await supabase
      .from("users")
      .select("*", { count: "exact", head: true });

    if (error) {
      console.warn("Could not check if users exist. Make sure you have created the tables in Supabase SQL editor:", error.message);
      return;
    }

    if (count === 0) {
      console.log("Seeding default users into Supabase database...");
      const hash = bcrypt.hashSync("yud123", 10);
      
      const seedData = [];
      // Main Admin
      seedData.push({ name: "Main Admin", email: "admin@swachhnet.com", password: hash, role: "main_admin", zone: "All", area: "All" });
      // Citizen
      seedData.push({ name: "Citizen User", email: "citizen@swachhnet.com", password: hash, role: "citizen", zone: "Unknown", area: "Unknown" });
      
      // Zone Admins
      const zones = ["North", "South", "East", "West"];
      zones.forEach(z => {
        seedData.push({ name: `${z} Zone Admin`, email: `${z.toLowerCase()}@swachhnet.com`, password: hash, role: "zone_admin", zone: z, area: "All" });
      });

      // Area Admins
      const cbeAreas = {
        "North": ["Gandhipuram", "RS Puram", "Saibaba Colony", "Tatabad", "Selvapuram", "Ganapathy"],
        "South": ["Singanallur", "Ramanathapuram", "Podanur", "Sundarapuram"],
        "East": ["Peelamedu", "Kalapatti", "Chinniyampalayam"],
        "West": ["Kuniamuthur", "Madukkarai", "Kovaipudur"]
      };

      Object.entries(cbeAreas).forEach(([zoneName, areas]) => {
        areas.forEach(areaName => {
          const emailPrefix = areaName.toLowerCase().replace(/\s+/g, "");
          seedData.push({
            name: `${areaName} Admin`,
            email: `${emailPrefix}@swachhnet.com`,
            password: hash,
            role: "sub_admin",
            zone: zoneName,
            area: areaName
          });
        });
      });

      const { error: insertError } = await supabase.from("users").insert(seedData);
      if (insertError) {
        console.error("Error seeding users:", insertError.message);
      } else {
        console.log("Seeded all default users successfully.");
      }
    }
  } catch (err: any) {
    console.error("Error checking/seeding users:", err.message);
  }
}
