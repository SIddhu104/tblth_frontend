import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Heart, ShieldCheck, Target, UserRound } from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import { apiRequest } from '../services/api.js';
import '../styles/pages/AboutPage.css';

const defaultOwners = [
  {
    id: 'vaibhav',
    name: 'Vaibhav Janve',
    role: 'Co-Founder · Lead Instructor',
    bio: 'Vaibhav is a Forex educator whose study of Smart Money Concepts, ICT methodology, and market structure analysis informs the academy’s core curriculum.\n\nAs Lead Instructor, he turns complex institutional trading concepts into structured lessons, with an emphasis on understanding the reasoning behind a setup. His teaching covers SMC and ICT concepts, BOS, CHOCH, FVG, liquidity, and live market analysis.',
    image: { url: '' },
  },
  {
    id: 'raju',
    name: 'Raju Kesarkar',
    role: 'Co-Founder · Trading Educator',
    bio: 'Raju brings a structured, analytical approach to Forex education, with a focus on risk management, trading psychology, and foundational market knowledge.\n\nHis curriculum contributions include Forex fundamentals, money-management frameworks, trading psychology, and entry and exit strategies. His teaching is guided by market understanding, disciplined risk management, and a resilient mindset.',
    image: { url: '' },
  },
];

const principles = [
  {
    icon: BookOpen,
    title: 'Education before promises',
    description: 'Clear, structured learning focused on understanding concepts rather than selling shortcuts.',
  },
  {
    icon: ShieldCheck,
    title: 'Respect for risk',
    description: 'Trading involves risk. We encourage informed decisions and responsible risk management.',
  },
  {
    icon: Heart,
    title: 'A practical learning path',
    description: 'Lessons and market examples help learners build knowledge one step at a time.',
  },
];

export default function AboutPage() {
  const [customContent, setCustomContent] = useState(null);

  useEffect(() => {
    apiRequest('/api/content/about')
      .then(response => setCustomContent(response.data || response))
      .catch(() => {});
  }, []);

  const customParagraphs = customContent?.content
    ? customContent.content.split(/\n\s*\n/).map(text => text.trim()).filter(Boolean)
    : [];
  const intro = customParagraphs[0]
    || 'We help learners approach Forex with structure, a clear process, and an understanding of risk.';
  const owners = Array.isArray(customContent?.owners) ? customContent.owners : defaultOwners;
  const founderSection = owners.length > 0 && (
    <section className="about-founders about-section">
      <div className="about-section-heading about-centered-heading">
        <span className="about-eyebrow"><i /> THE PEOPLE BEHIND THE ACADEMY</span>
        <h2>Meet the owners</h2>
        <p>Meet the people behind our learning community and approach to trading education.</p>
      </div>
      <div className="about-founder-grid">
        {owners.map(owner => {
          const ownerName = String(owner.name || '');
          const initials = ownerName.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase();
          const bioParagraphs = (owner.bio || '').split(/\n\s*\n/).map(text => text.trim()).filter(Boolean);
          return (
            <article className="about-founder-card" key={owner.id}>
              <div className="about-founder-photo">
                {owner.image?.url
                  ? <img src={owner.image.url} alt={`${ownerName}${owner.role ? `, ${owner.role}` : ''}`} loading="lazy" />
                  : (
                    <div className="about-founder-placeholder">
                      <UserRound size={36} />
                      <span>{initials || '?'}</span>
                    </div>
                  )}
                <span className="about-founder-tag">OWNER</span>
              </div>
              <div className="about-founder-content">
                {owner.role && <p className="about-founder-role">{owner.role}</p>}
                <h3>{ownerName}</h3>
                <div className="about-founder-bio">
                  {bioParagraphs.map((paragraph, index) => <p key={`${owner.id}-${index}`}>{paragraph}</p>)}
                </div>
              </div>
            </article>
          );
        })}
      </div>
      <p className="about-photo-note">
        Owner portraits and profiles are managed from Admin → Site content → About Us.
      </p>
    </section>
  );

  return (
    <PublicLayout>
      <div className="about-page">
        <section className="about-hero">
          <div className="about-hero-inner">
            <div className="about-hero-copy">
              <span className="about-eyebrow"><i /> {customContent?.title || 'ABOUT THE ACADEMY'}</span>
              <h1>
                Learn with clarity.
                <span>Trade with discipline.</span>
              </h1>
              <p>{intro}</p>
              <div className="about-hero-actions">
                <Link to="/lectures" className="about-button about-button-gold">
                  Explore learning <ArrowRight size={17} />
                </Link>
                <Link to="/contact" className="about-button about-button-outline">
                  Contact the academy
                </Link>
              </div>
              <div className="about-hero-note">
                <ShieldCheck size={17} />
                <span>Education first. Risk awareness always.</span>
              </div>
            </div>
            <div className="about-hero-art">
              <img src="/gold-bull-hero.png" alt="Trade Be Like Trojan Horse Academy emblem" />
              <div className="about-art-caption">
                <span>TRADE BE LIKE</span>
                <strong>TROJAN HORSE</strong>
                <small>Knowledge · Patience · Process</small>
              </div>
            </div>
          </div>
        </section>

        <section className="about-story about-section">
          <div className="about-section-heading">
            <span className="about-eyebrow"><i /> WHY WE STARTED</span>
            <h2>A more thoughtful way to learn trading.</h2>
          </div>
          <div className="about-story-grid">
            <div className="about-story-copy">
              {customParagraphs.length > 1
                ? customParagraphs.slice(1).map((paragraph, index) => <p key={index}>{paragraph}</p>)
                : <>
                  <p>
                    Trade Be Like Trojan Horse Trading Academy was founded by Vaibhav
                    Janve and Raju Kesarkar to make Forex education more accessible,
                    honest, and structured.
                  </p>
                  <p>
                    The academy is built around a simple idea: serious learners
                    deserve clear explanations, practical examples, and realistic
                    conversations about risk—not promises of guaranteed profits.
                  </p>
                  <p>
                    Today, the learning platform brings together structured video
                    lessons and live market-analysis sessions, covering foundations
                    through Smart Money Concepts and ICT methodology.
                  </p>
                </>}
            </div>
            <aside className="about-purpose-card">
              <div className="about-purpose-icon"><Target size={23} /></div>
              <span className="about-eyebrow"><i /> OUR PURPOSE</span>
              <h3>Build understanding that lasts beyond one trade.</h3>
              <p>
                We focus on market knowledge, a repeatable learning process, and
                responsible risk awareness so students can make informed decisions.
              </p>
            </aside>
          </div>
        </section>

        <section className="about-principles about-section">
          <div className="about-section-heading">
            <span className="about-eyebrow"><i /> WHAT GUIDES US</span>
            <h2>Our principles</h2>
          </div>
          <div className="about-principle-grid">
            {principles.map(({ icon: Icon, title, description }, index) => (
              <article className="about-principle-card" key={title}>
                <span className="about-principle-number">0{index + 1}</span>
                <div className="about-principle-icon"><Icon size={21} /></div>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>

        {founderSection}

        <section className="about-disclaimer">
          <div className="about-disclaimer-icon"><ShieldCheck size={22} /></div>
          <div>
            <h2>Education, not financial advice</h2>
            <p>
              Academy content is for education and information only. It is not
              financial advice or a trading recommendation. Forex trading carries
              significant risk, and past results do not guarantee future performance.
              Never trade with money you cannot afford to lose.
            </p>
          </div>
        </section>
      </div>
    </PublicLayout>
  );
}
