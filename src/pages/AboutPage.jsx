import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Target,
  Eye,
  Heart,
  BookOpen,
  Users,
  Shield,
  Award,
  ArrowRight,
} from "lucide-react";
import PublicLayout from "../layouts/PublicLayout";
import { apiRequest } from "../services/api.js";

const VALUES = [
  {
    icon: Target,
    title: "Education First",
    desc: "We prioritise genuine knowledge transfer over marketing promises. Every concept is explained thoroughly and honestly.",
  },
  {
    icon: Shield,
    title: "Integrity",
    desc: "We never make unrealistic profit claims. Trading involves risk and we communicate that clearly and consistently.",
  },
  {
    icon: BookOpen,
    title: "Structured Learning",
    desc: "Our curriculum is carefully sequenced — from fundamentals to advanced — ensuring a solid foundation at every stage.",
  },
  {
    icon: Heart,
    title: "Student Success",
    desc: "Every lecture, resource, and session is designed with one goal: helping students become better, more disciplined traders.",
  },
];

const AboutPage = () => {
  const [customContent, setCustomContent] = useState(null);
  useEffect(() => { apiRequest('/api/content/about').then(res => setCustomContent(res.data || res)).catch(() => {}); }, []);
  const customParagraphs = customContent?.content ? customContent.content.split(/\n\s*\n/).map(text => text.trim()).filter(Boolean) : [];
  return (
    <PublicLayout>
      {/* Hero */}
      <section className="relative pt-32 pb-20 hero-gradient overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative">
          <div className="gold-divider mx-auto mb-6" />
          <h1 className="section-heading mb-6">
            {customContent?.title || <>About <span className="text-gold-gradient">Trade Be Like Trojan Horse</span></>}
          </h1>
          <p className="text-slate-400 text-lg leading-relaxed">
            {customParagraphs[0] || 'A professional Forex trading education academy committed to equipping students with the knowledge, tools, and discipline to approach the markets with confidence.'}
          </p>
        </div>
      </section>

      {/* Our Story */}
      <section className="py-20 bg-[#0d1226]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            <div>
              <div className="gold-divider mb-5" />
              <h2 className="section-heading mb-6">Our Story</h2>
              <div className="space-y-4 text-slate-400 leading-relaxed">
                {customContent?.content ? customParagraphs.slice(1).map((paragraph, index) => <p key={index}>{paragraph}</p>) : <>
                <p>
                  Trade Be Like Trojan Horse Trading Academy was founded by{" "}
                  <strong className="text-white">Vaibhav Janve</strong> and{" "}
                  <strong className="text-white">Raju Kesarkar</strong> — two
                  traders who recognised a significant gap in accessible,
                  honest, and structured Forex education.
                </p>
                <p>
                  The academy began with a simple belief: that every serious
                  student deserves access to the same institutional-level
                  knowledge that professional traders use — presented clearly,
                  without hype, and without making unrealistic promises about
                  profits.
                </p>
                <p>
                  The name "Trojan Horse" reflects the strategic, patient, and
                  disciplined mindset that the founders believe separates
                  consistent traders from impulsive ones — entering the market
                  with preparation, precision, and purpose.
                </p>
                <p>
                  Today, the academy offers a comprehensive digital learning
                  platform covering everything from Forex fundamentals to
                  advanced Smart Money Concepts and ICT methodology, delivered
                  through structured video lectures and live market analysis
                  sessions.
                </p>
                </>}
              </div>
            </div>

            <div className="space-y-4">
              <div className="card">
                <div className="flex items-center gap-3 mb-3">
                  <Target size={20} className="text-amber-400" />
                  <h3 className="text-white font-semibold">Our Mission</h3>
                </div>
                <p className="text-slate-400 text-sm leading-relaxed">
                  To provide honest, structured, and professional Forex trading
                  education that empowers students to approach the markets with
                  real knowledge, discipline, and a risk-aware mindset.
                </p>
              </div>
              <div className="card">
                <div className="flex items-center gap-3 mb-3">
                  <Eye size={20} className="text-amber-400" />
                  <h3 className="text-white font-semibold">Our Vision</h3>
                </div>
                <p className="text-slate-400 text-sm leading-relaxed">
                  To build a respected community of educated, disciplined Forex
                  traders who understand market structure, smart money
                  behaviour, and sustainable risk management practices.
                </p>
              </div>
              <div className="card">
                <div className="flex items-center gap-3 mb-3">
                  <BookOpen size={20} className="text-amber-400" />
                  <h3 className="text-white font-semibold">
                    Teaching Methodology
                  </h3>
                </div>
                <p className="text-slate-400 text-sm leading-relaxed">
                  Video-based instruction, progressive curriculum design, live
                  market application sessions, and ongoing content updates to
                  reflect real market conditions and evolving methodologies.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Founders */}
      <section className="py-20 bg-[#0a0e1a]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <div className="gold-divider mx-auto mb-5" />
            <h2 className="section-heading">Meet Our Founders</h2>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Vaibhav */}
            <div className="card">
              <div className="flex items-start gap-5 mb-5">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-800 flex items-center justify-center shrink-0 text-white font-bold text-3xl font-display">
                  V
                </div>
                <div>
                  <h3 className="text-white font-bold text-xl mb-0.5">
                    Vaibhav Janve
                  </h3>
                  <p className="text-amber-400 text-sm font-medium">
                    Co-Founder & Lead Instructor
                  </p>
                </div>
              </div>
              <div className="space-y-3 text-slate-400 text-sm leading-relaxed">
                <p>
                  Vaibhav Janve is a Forex educator and co-founder of Trade Be
                  Like Trojan Horse Trading Academy. His deep study of Smart
                  Money Concepts, ICT methodology, and market structure analysis
                  forms the backbone of the academy's core curriculum.
                </p>
                <p>
                  Vaibhav is passionate about breaking down complex
                  institutional trading concepts into clear, actionable lessons
                  that students at every level can understand and apply. His
                  teaching approach emphasises understanding the "why" behind
                  every trade setup, not just the "what."
                </p>
                <p>
                  As Lead Instructor, Vaibhav designs and delivers the primary
                  lecture content, focusing on SMC, ICT concepts, BOS, CHOCH,
                  FVG, liquidity, and live market analysis.
                </p>
              </div>
            </div>

            {/* Raju */}
            <div className="card">
              <div className="flex items-start gap-5 mb-5">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-800 flex items-center justify-center shrink-0 text-white font-bold text-3xl font-display">
                  R
                </div>
                <div>
                  <h3 className="text-white font-bold text-xl mb-0.5">
                    Raju Kesarkar
                  </h3>
                  <p className="text-amber-400 text-sm font-medium">
                    Co-Founder & Trading Educator
                  </p>
                </div>
              </div>
              <div className="space-y-3 text-slate-400 text-sm leading-relaxed">
                <p>
                  Raju Kesarkar is a co-founder and trading educator at Trade Be
                  Like Trojan Horse Academy. He brings a structured, analytical
                  approach to Forex education, with a particular focus on risk
                  management, trading psychology, and foundational market
                  knowledge.
                </p>
                <p>
                  Raju believes that sustainable trading performance is built on
                  three pillars: deep market understanding, disciplined risk
                  management, and a resilient psychological framework. These
                  principles guide everything he teaches at the academy.
                </p>
                <p>
                  His curriculum contributions include Forex fundamentals, money
                  management frameworks, trading psychology, and entry and exit
                  strategy modules.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-20 bg-[#0d1226]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <div className="gold-divider mx-auto mb-5" />
            <h2 className="section-heading mb-4">Our Core Values</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {VALUES.map((v) => (
              <div key={v.title} className="card text-center">
                <div className="w-12 h-12 rounded-xl bg-amber-500/12 border border-amber-500/20 flex items-center justify-center mx-auto mb-4">
                  <v.icon size={22} className="text-amber-400" />
                </div>
                <h3 className="text-white font-semibold mb-2">{v.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">
                  {v.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Disclaimer */}
      <section className="py-12 bg-[#0a0e1a]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="card border-amber-500/15 bg-amber-500/4">
            <p className="text-amber-300 font-semibold text-sm mb-2">
              ⚠ Educational Disclaimer
            </p>
            <p className="text-slate-400 text-sm leading-relaxed">
              All content provided by Trade Be Like Trojan Horse Trading Academy
              is for educational and informational purposes only. It does not
              constitute financial advice or trading recommendations. Forex
              trading involves significant financial risk. Past results shown in
              educational content do not guarantee future performance. Always
              trade responsibly and never risk more than you can afford to lose.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-[#0a0e1a]">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="section-heading mb-4">Begin Your Education Today</h2>
          <p className="text-slate-400 mb-8">
            Explore our lecture library or contact us to learn more about the
            academy.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/lectures" className="btn-primary">
              Browse Lectures <ArrowRight size={16} />
            </Link>
            <Link to="/contact" className="btn-secondary">
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};

export default AboutPage;
