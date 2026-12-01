import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import '../styles/pages/ContentPages.css';
import { apiRequest } from '../services/api.js';

const pages = {
  '/terms': {
    title: 'Terms & Conditions',
    introduction: 'These terms explain how to use the Trade Be Like Trojan Horse Academy website, learning materials, and membership services.',
    sections: [
      {
        title: 'Accounts and security',
        paragraphs: [
          'Provide accurate account information, keep your login credentials private, and tell us if you suspect someone else has accessed your account. You are responsible for activity carried out through your account.',
          'Accounts are for the registered learner. Do not share access with another person or create duplicate accounts to bypass membership limits.',
        ],
      },
      {
        title: 'Subscriptions, payments, and access',
        paragraphs: [
          'Plan pricing, included features, and subscription duration are shown before checkout. A membership becomes active after the payment provider confirms payment. Access to paid learning materials ends when the subscription expires or is otherwise no longer active.',
          'A subscription does not renew automatically unless the checkout flow clearly states otherwise. Payment records are retained for accounting, payment support, and legal requirements, including when an account is deleted. Refund and cancellation requests are handled under the Refund Policy.',
        ],
      },
      {
        title: 'Learning rules and academy conduct',
        paragraphs: [
          'Use the academy respectfully and only for lawful educational purposes. Do not harass, threaten, impersonate, spam, or post unlawful, abusive, misleading, or otherwise harmful material.',
          'Do not copy, record, redistribute, resell, publish, or share private course videos, course materials, or membership access without written permission. Do not attempt to bypass access controls or disrupt the website or its services.',
          'The academy may review and remove content that violates these rules and may suspend access for misuse, subject to applicable law.',
        ],
      },
      {
        title: 'Educational content and trading risk',
        paragraphs: [
          'Academy materials are for education only. They are not investment, financial, tax, or legal advice, and are not a recommendation to buy or sell any financial product.',
          'Forex, CFDs, and leveraged trading involve substantial risk and can result in the loss of capital. Examples and past results do not guarantee future outcomes. You are responsible for your own decisions and should understand the risks before trading.',
        ],
      },
      {
        title: 'Account deletion and records',
        paragraphs: [
          'You may request deletion of your student account from your dashboard. Deletion removes your profile, subscription records, learning progress, ratings, and comments. Payment history is retained for financial and legal recordkeeping and is not deleted with the account.',
        ],
      },
      {
        title: 'Questions',
        paragraphs: [
          'Contact the academy through the Contact page for questions about these terms, subscriptions, or account access. These terms should be reviewed for compliance with the laws applicable to the academy and its learners.',
        ],
      },
    ],
  },
  '/privacy-policy': {
    title: 'Privacy Policy',
    introduction: 'This policy describes how Trade Be Like Trojan Horse Academy uses personal information when you visit the website or use an account.',
    sections: [
      {
        title: 'Information we use',
        paragraphs: [
          'We use account details you provide, such as your name, email address, phone number, and profile image. The service also processes learning activity, subscription status, support messages, and payment references needed to operate your account and provide academy services.',
        ],
      },
      {
        title: 'Why we use it',
        paragraphs: [
          'Information is used to create and secure accounts, provide course access, process subscriptions, support learners, respond to enquiries, improve the service, prevent abuse, and meet legal or accounting obligations.',
        ],
      },
      {
        title: 'Payments and retention',
        paragraphs: [
          'Payments are processed by the payment provider. The academy does not store raw card numbers or card security codes. Payment and transaction records may be retained after account deletion for accounting, payment support, fraud prevention, and legal requirements.',
        ],
      },
      {
        title: 'Your choices',
        paragraphs: [
          'You can update your profile from the student dashboard or request account deletion there. Deleting an account removes its profile and learning history; payment records are retained as described above. You may contact the academy to ask about access, correction, or other privacy requests, subject to applicable law.',
        ],
      },
      {
        title: 'Contact',
        paragraphs: [
          'Use the Contact page to submit a privacy question or request. This policy should be reviewed against the privacy laws and retention obligations that apply to the academy.',
        ],
      },
    ],
  },
  '/risk-disclaimer': {
    title: 'Trading Risk Disclaimer',
    sections: [
      {
        title: 'Important risk information',
        paragraphs: [
          'Forex, CFDs, and leveraged trading involve substantial risk and may result in loss of capital. Educational examples are illustrative and are not investment advice, a recommendation to trade, or a promise of performance. No strategy, indicator, course, or mentor can guarantee profits. Learners are responsible for their own decisions and should understand products and risks before trading.',
        ],
      },
    ],
  },
  '/refund-policy': {
    title: 'Refund Policy',
    sections: [
      {
        title: 'Refund and cancellation requests',
        paragraphs: [
          'For help with a subscription, cancellation, or payment issue, contact the academy with your registered email and payment reference. Any refund eligibility and processing will be handled in accordance with applicable law and the terms shown at purchase.',
        ],
      },
    ],
  },
};

export default function LegalPage() {
  const { pathname } = useLocation();
  const page = pages[pathname] || pages['/terms'];
  const slug = pathname === '/privacy-policy' ? 'privacy' : pathname === '/terms' ? 'terms' : null;
  const [customContent, setCustomContent] = useState(null);
  useEffect(() => { if (!slug) return; apiRequest(`/api/content/${slug}`).then(res => setCustomContent(res.data || res)).catch(() => {}); }, [slug]);
  const customParagraphs = customContent?.content ? customContent.content.split(/\n\s*\n/).map(text => text.trim()).filter(Boolean) : [];
  return (
    <div className="content-page">
      <section className="page-hero legal-hero">
        <div className="eyebrow"><i /> ACADEMY INFORMATION</div>
        <h1>{customContent?.title || page.title}</h1>
        {page.introduction && <p>{page.introduction}</p>}
      </section>
      <section className="legal-content section">
        {customParagraphs.length ? customParagraphs.map((paragraph, index) => <article className="legal-section" key={index}><p>{paragraph}</p></article>) : page.sections.map(section => (
          <article className="legal-section" key={section.title}>
            <h2>{section.title}</h2>
            {section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
          </article>
        ))}
        <div className="form-result">
          These policies are provided for general information and should be reviewed for the laws and requirements applicable to the academy.
        </div>
        <Link className="text-link" to="/">Back to homepage ↗</Link>
      </section>
    </div>
  );
}
