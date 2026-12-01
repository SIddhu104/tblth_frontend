import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';
export default function SiteLayout() {
  return <><Navbar/><main className="page-main"><Outlet/></main><Footer/></>;
}
