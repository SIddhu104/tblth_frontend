import React from 'react';
import { ArrowUpRight, Instagram, Youtube } from 'lucide-react';
import { Link } from 'react-router-dom';
import Logo from './Logo.jsx';
import '../styles/components/Footer.css';
export default function Footer() {
  return <footer className="site-footer">
    <div className="footer-top"><div><Logo/><p>Build your trading process.<br/>Respect the risk. Trust the plan.</p></div>
      <div className="footer-links"><span>EXPLORE</span><a href="/lectures">Paid lectures</a><a href="/videos">YouTube videos</a><Link to="/about">About the academy</Link></div>
      <div className="footer-links"><span>ACCOUNT</span><a href="/signup">Create account</a><a href="/login">Student login</a><Link to="/contact">Contact</Link></div>
      <div className="footer-social"><span>FOLLOW THE JOURNEY</span><a href="https://instagram.com/trade_be_like_trojan_horse" target="_blank" rel="noreferrer"><Instagram size={17}/> Instagram <ArrowUpRight size={14}/></a><a href="/videos"><Youtube size={17}/> Video library <ArrowUpRight size={14}/></a></div>
    </div>
    <div className="footer-bottom"><span>© {new Date().getFullYear()} Trade Be Like Trojan Horse</span><span>Education first. Risk awareness always.</span><div><a href="/terms">Terms</a><a href="/privacy-policy">Privacy</a><a href="/risk-disclaimer">Risk disclaimer</a></div></div>
  </footer>;
}
