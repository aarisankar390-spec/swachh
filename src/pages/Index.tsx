import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Leaf, Users, Truck, Recycle, BarChart3, Shield,
  ArrowRight, Camera, BookOpen
} from "lucide-react";
import { StatCounter } from "@/components/StatCounter";
import { TopHeader } from "@/components/TopHeader";

const stats = [
  { icon: Recycle, value: "12.4M", label: "Tons Waste Segregated" },
  { icon: Users, value: "84.2M", label: "Citizens Trained" },
  { icon: Truck, value: "2.1M", label: "Collections Today" },
  { icon: BarChart3, value: "38%", label: "Landfill Reduction" },
];

const features = [
  { icon: BookOpen, title: "Citizen Training", desc: "Mandatory courses on waste segregation, composting, and recycling.", to: "/training" },
  { icon: Camera, title: "Report Waste", desc: "See illegal dumping? Snap a photo and report instantly.", to: "/report" },
  { icon: Truck, title: "Track Collection", desc: "Live tracking of waste collection vehicles in your area.", to: "/dashboard" },
];

const steps = [
  { num: "01", title: "Complete Training", desc: "Take mandatory waste management courses and get certified." },
  { num: "02", title: "Segregate Daily", desc: "Log your daily waste segregation and maintain your score." },
  { num: "03", title: "Report Issues", desc: "Spot illegal dumping? Report it with a photo and geo-tag." },
];

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <TopHeader />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="container py-20 md:py-32">
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="max-w-2xl"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <Leaf className="h-4 w-4" />
              Swachh Bharat Digital Mission
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl text-display leading-tight">
              Clean Streets,{" "}
              <span className="text-primary">Smart Cities.</span>
            </h1>
            <p className="text-body text-lg mt-4 max-w-lg">
              India's national platform for citizen-driven waste management. Train, segregate, report, and earn rewards for building a zero-waste future.
            </p>
            <div className="flex flex-wrap gap-3 mt-8">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-md font-medium press-in hover:opacity-90 transition-opacity"
              >
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/training"
                className="inline-flex items-center gap-2 surface-1 px-6 py-3 rounded-md font-medium press-in hover:bg-muted transition-colors"
              >
                <BookOpen className="h-4 w-4" />
                Start Training
              </Link>
            </div>
          </motion.div>

          {/* Decorative */}
          <div className="absolute top-10 right-10 w-72 h-72 bg-primary/5 rounded-full blur-3xl pointer-events-none hidden lg:block" />
          <div className="absolute bottom-10 right-40 w-48 h-48 bg-secondary/5 rounded-full blur-3xl pointer-events-none hidden lg:block" />
        </div>
      </section>

      {/* Stats */}
      <section className="container pb-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((stat, i) => (
            <StatCounter key={stat.label} {...stat} delay={i * 0.1} />
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="container py-16 border-t border-border">
        <motion.div initial={{ y: 10, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }}>
          <h2 className="text-2xl md:text-3xl text-display">How It Works</h2>
          <p className="text-body mt-2">Three simple steps to become a responsible waste citizen.</p>
        </motion.div>
        <div className="grid md:grid-cols-3 gap-6 mt-10">
          {steps.map((step, i) => (
            <motion.div
              key={step.num}
              initial={{ y: 10, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="relative"
            >
              <span className="text-5xl font-bold text-muted/60 font-mono">{step.num}</span>
              <h3 className="text-sm font-semibold text-foreground mt-2">{step.title}</h3>
              <p className="text-body text-sm mt-1">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="container py-16 border-t border-border">
        <motion.div initial={{ y: 10, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }}>
          <h2 className="text-2xl md:text-3xl text-display">Platform Features</h2>
          <p className="text-body mt-2">Everything you need for responsible waste management.</p>
        </motion.div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-10">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ y: 10, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
            >
              <Link
                to={f.to}
                className="surface-1 rounded-lg p-5 block hover:shadow-[0_1px_3px_rgba(0,0,0,0.1)] transition-shadow press-in"
              >
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center mb-3">
                  <f.icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="text-sm font-semibold text-foreground">{f.title}</h3>
                <p className="text-body text-sm mt-1">{f.desc}</p>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container py-16 border-t border-border">
        <div className="surface-1 rounded-lg p-8 md:p-12 text-center">
          <Shield className="h-10 w-10 text-primary mx-auto mb-4" />
          <h2 className="text-2xl md:text-3xl text-display">
            Your area is <span className="text-primary font-mono">84%</span> compliant.
          </h2>
          <p className="text-body mt-2 max-w-md mx-auto">
            Help reach 100%. Complete your training, segregate daily, and earn Green Points.
          </p>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-md font-medium mt-6 press-in hover:opacity-90 transition-opacity"
          >
            Join the Mission
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="container py-8 border-t border-border">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Leaf className="h-4 w-4 text-primary" />
            <span className="font-medium text-foreground">SwachhNet</span>
            <span>— Smart India Hackathon 2024</span>
          </div>
          <p>Building a Zero-Waste India 🇮🇳</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
