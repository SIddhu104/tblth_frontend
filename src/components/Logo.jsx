import React from 'react';
export default function Logo({ small = false }) {
  return <a className={`brand-lockup ${small ? 'brand-small' : ''}`} href="/" aria-label="Trade Be Like Trojan Horse home">
    <img src="/logo.png" alt="" />
    <span><b>TRADE BE LIKE</b><strong>TROJAN HORSE</strong></span>
  </a>;
}
