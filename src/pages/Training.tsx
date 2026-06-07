import { motion } from "framer-motion";
import { Award, BookOpen } from "lucide-react";
import { TopHeader } from "@/components/TopHeader";
import { BottomNav } from "@/components/BottomNav";
import { TrainingCard } from "@/components/TrainingCard";
import { Progress } from "@/components/ui/progress";

const courses = [
  { 
    title: "Types of Waste", 
    description: "Learn about dry, wet, and hazardous waste categories", 
    progress: 100, 
    duration: "8 min", 
    completed: true,
    content: "Understanding the different types of waste is the foundation of effective waste management.\n\n1. Wet Waste (Organic): This includes biodegradable items like vegetable peels, leftover food, tea leaves, and garden waste. Wet waste is highly compostable.\n2. Dry Waste (Inorganic): This consists of recyclable materials such as plastic, glass, paper, cardboard, and metal.\n3. Hazardous Waste: Items that pose a threat to health or the environment, including batteries, medical waste, paints, and chemicals.\n\nBy correctly identifying these categories, citizens can ensure that waste goes to the right processing facilities rather than clogging landfills.",
    videoUrl: "https://www.youtube.com/embed/H--LWj2KpoM"
  },
  { 
    title: "Source Segregation", 
    description: "How to segregate waste at the household level", 
    progress: 100, 
    duration: "12 min", 
    completed: true,
    content: "Source segregation means separating waste at the point where it is generated—typically in your home.\n\nKey Practices:\n- Keep two separate bins: A Green bin for wet waste and a Blue/White bin for dry waste.\n- Rinse containers: Ensure plastic and glass containers are cleaned of food residue before tossing them into the dry waste bin.\n- Do not mix: Even a small amount of wet waste can contaminate a whole batch of dry recyclables, rendering them useless.\n\nEffective segregation reduces the burden on municipal workers and drastically increases the recycling rate of your city.",
    videoUrl: "https://www.youtube.com/embed/A8udcpxDLtc" 
  },
  { 
    title: "Composting at Home", 
    description: "Turn kitchen waste into nutrient-rich compost", 
    progress: 60, 
    duration: "15 min", 
    completed: false,
    content: "Home composting is a rewarding process that converts your daily kitchen scraps into dark, nutrient-dense fertilizer for plants.\n\nSteps to start:\n1. Choose a Bin: Use a container with adequate holes for aeration.\n2. Layering: Alternate between 'Greens' (wet waste like fruit peels, coffee grounds) and 'Browns' (dry leaves, shredded paper, cardboard).\n3. Maintenance: Keep the pile moist but not soggy, and turn it every few days to introduce oxygen.\n\nWithin 4-6 weeks, your waste will break down into rich compost, eliminating foul odors and the need to send wet waste to landfills.",
    videoUrl: "https://www.youtube.com/embed/LtGPQtQpVWI"
  },
  { 
    title: "Plastic Reduction", 
    description: "Reduce, reuse, and recycle plastic waste effectively", 
    progress: 0, 
    duration: "10 min", 
    completed: false,
    content: "Plastic pollution is one of the most pressing environmental challenges today. The best strategy is the 3 R's: Reduce, Reuse, Recycle.\n\n- Reduce: Avoid single-use plastics like straws, plastic cutlery, and carry bags. Always bring your own cloth bag when shopping.\n- Reuse: Repurpose plastic containers for storage. Opt for refillable options instead of buying new bottles.\n- Recycle: When you must discard plastic, ensure it goes into the dry waste bin. Note that multi-layered plastics (like chips packets) are very difficult to recycle, so reducing their consumption is vital.",
    videoUrl: "https://www.youtube.com/embed/bz0SnHRBfd4"
  },
  { 
    title: "Hazardous Waste", 
    description: "Safe handling of batteries, chemicals, and e-waste", 
    progress: 0, 
    duration: "12 min", 
    completed: false,
    content: "Household hazardous waste requires special care because it can leach toxic chemicals into the soil and water supply if sent to regular landfills.\n\nCommon hazardous items:\n- E-waste: Old phones, chargers, broken appliances.\n- Chemical Waste: Paint cans, motor oil, strong cleaning agents.\n- Medical Waste: Expired medicines, used syringes.\n\nAction Plan: Never mix these with regular dry or wet waste. Store them in a separate, secure box and hand them over during specialized hazardous waste collection drives or drop them at designated e-waste centers.",
    videoUrl: "https://www.youtube.com/embed/7h4vS9Zd2g0"
  },
  { 
    title: "Community Waste Management", 
    description: "How to organize waste drives and awareness campaigns", 
    progress: 0, 
    duration: "10 min", 
    completed: false,
    content: "Waste management is a collective responsibility. A single household's effort is amplified when an entire community participates.\n\nHow to get involved:\n- Start a Green Committee: Gather active members in your neighborhood or apartment complex to monitor waste segregation.\n- Set up Bulk Composting: For large communities, localized bulk composters are more efficient than individual bins.\n- Educate Support Staff: Run brief training sessions for housekeeping staff and waste collectors to ensure protocols are followed.\n\nBy taking leadership, you can transform your neighborhood into a zero-waste zone.",
    videoUrl: "https://www.youtube.com/embed/eub-bu_aSuI"
  },
];

const overallProgress = Math.round(courses.reduce((acc, c) => acc + c.progress, 0) / courses.length);

const Training = () => {
  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <TopHeader />
      <main className="container py-6">
        <motion.div initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
          <h1 className="text-xl text-display">Citizen Training</h1>
          <p className="text-body text-sm">Complete all modules to get certified</p>
        </motion.div>

        {/* Progress Overview */}
        <div className="surface-1 rounded-lg p-5 mt-6">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-primary" />
              <span className="text-sm font-semibold text-foreground">Overall Progress</span>
            </div>
            <span className="text-sm font-mono font-medium text-primary">{overallProgress}%</span>
          </div>
          <Progress value={overallProgress} className="h-2" />
          <p className="text-xs text-muted-foreground mt-2">
            {courses.filter((c) => c.completed).length} of {courses.length} modules completed
          </p>
        </div>

        {/* Required Badge */}
        <div className="flex items-center gap-2 mt-6 px-3 py-2 rounded-md bg-warning/10 border border-warning/20">
          <BookOpen className="h-4 w-4 text-warning" />
          <span className="text-sm font-medium text-warning">Training Required — Complete all modules to unlock waste collection services</span>
        </div>

        {/* Course List */}
        <div className="space-y-3 mt-6">
          {courses.map((course, i) => (
            <TrainingCard key={course.title} {...course} index={i} />
          ))}
        </div>
      </main>
      <BottomNav />
    </div>
  );
};

export default Training;
