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

const termsTranslations = {
  hi: {
    title: 'नियम एवं शर्तें',
    introduction: 'ये शर्तें बताती हैं कि Trade Be Like Trojan Horse Academy की वेबसाइट, अध्ययन सामग्री और सदस्यता सेवाओं का उपयोग कैसे करना है।',
    sections: [
      {
        title: 'खाता और सुरक्षा',
        paragraphs: [
          'अपने खाते की सही जानकारी दें, लॉगिन विवरण गोपनीय रखें और यदि आपको लगे कि किसी अन्य व्यक्ति ने आपके खाते का उपयोग किया है तो हमें बताएं। आपके खाते के माध्यम से की गई गतिविधियों की जिम्मेदारी आपकी होगी।',
          'खाता केवल पंजीकृत विद्यार्थी के उपयोग के लिए है। किसी अन्य व्यक्ति के साथ खाते की पहुंच साझा न करें और सदस्यता की सीमाओं से बचने के लिए कई खाते न बनाएं।',
        ],
      },
      {
        title: 'सदस्यता, भुगतान और पहुंच',
        paragraphs: [
          'योजना की कीमत, उसमें शामिल सुविधाएं और सदस्यता की अवधि भुगतान से पहले दिखाई जाती हैं। भुगतान सेवा प्रदाता द्वारा भुगतान की पुष्टि के बाद सदस्यता सक्रिय होती है। सदस्यता समाप्त होने या किसी अन्य कारण से निष्क्रिय होने पर सशुल्क अध्ययन सामग्री की पहुंच समाप्त हो जाती है।',
          'जब तक भुगतान प्रक्रिया में स्पष्ट रूप से ऐसा न बताया जाए, सदस्यता अपने आप नवीनीकृत नहीं होती। खाता हटाए जाने के बाद भी लेखांकन, भुगतान सहायता और कानूनी आवश्यकताओं के लिए भुगतान रिकॉर्ड रखे जा सकते हैं। रिफंड और रद्द करने के अनुरोध रिफंड नीति के अनुसार संभाले जाएंगे।',
        ],
      },
      {
        title: 'अध्ययन के नियम और अकादमी में आचरण',
        paragraphs: [
          'अकादमी का सम्मानपूर्वक और केवल वैध शैक्षिक उद्देश्यों के लिए उपयोग करें। किसी को परेशान या धमकाएं नहीं, किसी और की पहचान न अपनाएं, स्पैम न करें और गैरकानूनी, अपमानजनक, भ्रामक या हानिकारक सामग्री पोस्ट न करें।',
          'लिखित अनुमति के बिना निजी पाठ्यक्रम वीडियो, अध्ययन सामग्री या सदस्यता पहुंच की नकल, रिकॉर्डिंग, पुनर्वितरण, पुनर्विक्रय, प्रकाशन या साझाकरण न करें। पहुंच नियंत्रण को दरकिनार करने या वेबसाइट अथवा सेवाओं में बाधा डालने का प्रयास न करें।',
          'लागू कानून के अधीन, अकादमी इन नियमों का उल्लंघन करने वाली सामग्री की समीक्षा और उसे हटाने के साथ-साथ दुरुपयोग के लिए पहुंच निलंबित कर सकती है।',
        ],
      },
      {
        title: 'शैक्षिक सामग्री और ट्रेडिंग जोखिम',
        paragraphs: [
          'अकादमी की सामग्री केवल शिक्षा के लिए है। यह निवेश, वित्तीय, कर या कानूनी सलाह नहीं है और न ही किसी वित्तीय उत्पाद को खरीदने या बेचने की सिफारिश है।',
          'फॉरेक्स, CFDs और लीवरेज्ड ट्रेडिंग में काफी जोखिम होता है और पूंजी का नुकसान हो सकता है। उदाहरण और पिछले परिणाम भविष्य के नतीजों की गारंटी नहीं देते। अपने फैसलों की जिम्मेदारी आपकी है; ट्रेडिंग से पहले जोखिमों को समझें।',
        ],
      },
      {
        title: 'खाता हटाना और रिकॉर्ड',
        paragraphs: [
          'आप अपने डैशबोर्ड से विद्यार्थी खाता हटाने का अनुरोध कर सकते हैं। खाता हटाने पर आपकी प्रोफाइल, सदस्यता रिकॉर्ड, अध्ययन प्रगति, रेटिंग और टिप्पणियां हट जाती हैं। वित्तीय और कानूनी रिकॉर्ड रखने के लिए भुगतान इतिहास सुरक्षित रखा जाता है और खाते के साथ हटाया नहीं जाता।',
        ],
      },
      {
        title: 'प्रश्न',
        paragraphs: [
          'इन शर्तों, सदस्यता या खाते की पहुंच के बारे में प्रश्न हों तो Contact पेज के माध्यम से अकादमी से संपर्क करें। इन शर्तों की समीक्षा अकादमी और विद्यार्थियों पर लागू कानूनों के अनुसार की जानी चाहिए।',
        ],
      },
    ],
    note: 'यह अनुवाद समझने में सहायता के लिए है। अनुवाद और अंग्रेजी पाठ में अंतर होने पर अंग्रेजी पाठ मान्य होगा। यदि इन शर्तों का अंग्रेजी पाठ अकादमी द्वारा बदला गया है, तो उस अतिरिक्त सामग्री को यहां शामिल न किया गया हो सकता है।',
    homeLink: 'मुखपृष्ठ पर वापस जाएं ↗',
  },
  mr: {
    title: 'नियम आणि अटी',
    introduction: 'Trade Be Like Trojan Horse Academy ची वेबसाइट, अभ्याससामग्री आणि सदस्यत्व सेवा कशा वापराव्यात हे या अटी स्पष्ट करतात.',
    sections: [
      {
        title: 'खाते आणि सुरक्षा',
        paragraphs: [
          'खात्याची अचूक माहिती द्या, लॉगिनची माहिती गोपनीय ठेवा आणि दुसऱ्या कोणीतरी तुमच्या खात्यात प्रवेश केल्याचा संशय आल्यास आम्हाला कळवा. तुमच्या खात्याद्वारे झालेल्या कृतींसाठी तुम्ही जबाबदार आहात.',
          'खाते फक्त नोंदणीकृत विद्यार्थ्यासाठी आहे. खात्याचा प्रवेश दुसऱ्या व्यक्तीसोबत सामायिक करू नका आणि सदस्यत्वाच्या मर्यादा टाळण्यासाठी एकापेक्षा अधिक खाती तयार करू नका.',
        ],
      },
      {
        title: 'सदस्यत्व, देयके आणि प्रवेश',
        paragraphs: [
          'योजनेची किंमत, समाविष्ट सुविधा आणि सदस्यत्वाचा कालावधी पेमेंटपूर्वी दाखवला जातो. पेमेंट सेवा प्रदात्याकडून पुष्टी मिळाल्यानंतर सदस्यत्व सक्रिय होते. सदस्यत्वाची मुदत संपल्यावर किंवा ते अन्य कारणाने सक्रिय नसल्यास सशुल्क अभ्याससामग्रीचा प्रवेश संपतो.',
          'चेकआउट प्रक्रियेत स्पष्टपणे नमूद केले नसल्यास सदस्यत्वाचे नूतनीकरण आपोआप होत नाही. खाते हटवल्यानंतरही लेखा, पेमेंट सहाय्य आणि कायदेशीर गरजांसाठी पेमेंट नोंदी ठेवल्या जाऊ शकतात. परतावा आणि रद्द करण्याच्या विनंत्या परतावा धोरणानुसार हाताळल्या जातील.',
        ],
      },
      {
        title: 'अभ्यासाचे नियम आणि अकादमीतील वर्तन',
        paragraphs: [
          'अकादमीचा आदरपूर्वक आणि केवळ कायदेशीर शैक्षणिक कारणांसाठी वापर करा. कोणाला त्रास देऊ नका किंवा धमकावू नका, दुसऱ्याची ओळख धारण करू नका, स्पॅम करू नका आणि बेकायदेशीर, अपमानास्पद, दिशाभूल करणारी किंवा हानिकारक सामग्री पोस्ट करू नका.',
          'लेखी परवानगीशिवाय खाजगी कोर्स व्हिडिओ, अभ्याससामग्री किंवा सदस्यत्वाचा प्रवेश कॉपी, रेकॉर्ड, पुनर्वितरित, पुनर्विक्री, प्रकाशित किंवा शेअर करू नका. प्रवेश नियंत्रण चुकवण्याचा किंवा वेबसाइट अथवा सेवांमध्ये अडथळा आणण्याचा प्रयत्न करू नका.',
          'लागू कायद्याच्या अधीन राहून, या नियमांचे उल्लंघन करणाऱ्या सामग्रीचे पुनरावलोकन करून ती काढून टाकण्याचा आणि गैरवापरासाठी प्रवेश निलंबित करण्याचा अधिकार अकादमीकडे आहे.',
        ],
      },
      {
        title: 'शैक्षणिक सामग्री आणि ट्रेडिंगचा धोका',
        paragraphs: [
          'अकादमीची सामग्री केवळ शिक्षणासाठी आहे. ती गुंतवणूक, आर्थिक, कर किंवा कायदेशीर सल्ला नाही आणि कोणतेही आर्थिक उत्पादन खरेदी किंवा विक्री करण्याची शिफारस नाही.',
          'फॉरेक्स, CFDs आणि लीव्हरेज्ड ट्रेडिंगमध्ये मोठा धोका असतो आणि भांडवलाचे नुकसान होऊ शकते. उदाहरणे आणि मागील परिणाम भविष्यातील कामगिरीची हमी देत नाहीत. तुमच्या निर्णयांची जबाबदारी तुमची आहे; ट्रेडिंगपूर्वी जोखीम समजून घ्या.',
        ],
      },
      {
        title: 'खाते हटवणे आणि नोंदी',
        paragraphs: [
          'तुम्ही डॅशबोर्डमधून विद्यार्थी खाते हटवण्याची विनंती करू शकता. खाते हटवल्यावर तुमची प्रोफाइल, सदस्यत्वाच्या नोंदी, अभ्यासाची प्रगती, रेटिंग आणि टिप्पण्या हटवल्या जातात. आर्थिक आणि कायदेशीर नोंदींसाठी पेमेंट इतिहास जतन केला जातो आणि खात्यासोबत हटवला जात नाही.',
        ],
      },
      {
        title: 'प्रश्न',
        paragraphs: [
          'या अटी, सदस्यत्व किंवा खात्याच्या प्रवेशाबद्दल प्रश्न असल्यास Contact पेजद्वारे अकादमीशी संपर्क साधा. अकादमी आणि विद्यार्थ्यांना लागू असलेल्या कायद्यांनुसार या अटींचे पुनरावलोकन केले पाहिजे.',
        ],
      },
    ],
    note: 'हा अनुवाद समजण्यासाठी मदत म्हणून दिला आहे. अनुवाद आणि इंग्रजी मजकुरात फरक असल्यास इंग्रजी मजकूर लागू राहील. अकादमीने इंग्रजी अटींमध्ये बदल केले असल्यास, तो अतिरिक्त मजकूर येथे समाविष्ट नसेल.',
    homeLink: 'मुख्यपृष्ठावर परत जा ↗',
  },
};

export default function LegalPage() {
  const { pathname } = useLocation();
  const page = pages[pathname] || pages['/terms'];
  const slug = pathname === '/privacy-policy' ? 'privacy' : pathname === '/terms' ? 'terms' : null;
  const [customContent, setCustomContent] = useState(null);
  const [language, setLanguage] = useState('en');
  useEffect(() => { if (!slug) return; apiRequest(`/api/content/${slug}`).then(res => setCustomContent(res.data || res)).catch(() => {}); }, [slug]);
  const customParagraphs = customContent?.content ? customContent.content.split(/\n\s*\n/).map(text => text.trim()).filter(Boolean) : [];
  const isTermsPage = pathname === '/terms';
  const translatedTerms = isTermsPage && language !== 'en' ? termsTranslations[language] : null;
  return (
    <div className="content-page">
      <section className="page-hero legal-hero">
        <div className="eyebrow"><i /> ACADEMY INFORMATION</div>
        <h1>{translatedTerms?.title || customContent?.title || page.title}</h1>
        {page.introduction && <p>{translatedTerms?.introduction || page.introduction}</p>}
      </section>
      <section className="legal-content section">
        {isTermsPage && (
          <label className="legal-language-control">
            <span>Language / भाषा / भाषा</span>
            <select value={language} onChange={event => setLanguage(event.target.value)}>
              <option value="en">English</option>
              <option value="hi">हिन्दी</option>
              <option value="mr">मराठी</option>
            </select>
          </label>
        )}
        {translatedTerms
          ? translatedTerms.sections.map(section => (
            <article className="legal-section" key={section.title}>
              <h2>{section.title}</h2>
              {section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
            </article>
          ))
          : customParagraphs.length ? customParagraphs.map((paragraph, index) => <article className="legal-section" key={index}><p>{paragraph}</p></article>) : page.sections.map(section => (
          <article className="legal-section" key={section.title}>
            <h2>{section.title}</h2>
            {section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
          </article>
        ))}
        <div className="form-result">
          {translatedTerms?.note || 'These policies are provided for general information and should be reviewed for the laws and requirements applicable to the academy.'}
        </div>
        <Link className="text-link" to="/">{translatedTerms?.homeLink || 'Back to homepage ↗'}</Link>
      </section>
    </div>
  );
}
