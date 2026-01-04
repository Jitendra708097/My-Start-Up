import React from 'react';

const Privacy = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16 font-sans text-gray-700">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Privacy Policy</h1>
      <p className="text-sm text-gray-500 mb-10">Last updated: December 2023</p>

      <div className="space-y-8">
        <Section title="1. Information We Collect">
          <p>We collect several different types of information for various purposes to provide and improve our Service to you, including:</p>
          <ul className="list-disc pl-5 mt-2 space-y-1">
            <li>Personal Data (Email, Name, Phone number, Address)</li>
            <li>Usage Data (IP address, Browser type)</li>
            <li>Location Data (for delivery purposes)</li>
          </ul>
        </Section>

        <Section title="2. Use of Data">
          <p>HyperLocal uses the collected data for various purposes:</p>
          <ul className="list-disc pl-5 mt-2 space-y-1">
            <li>To provide and maintain the Service</li>
            <li>To notify you about changes to our Service</li>
            <li>To provide customer care and support</li>
            <li>To monitor the usage of the Service</li>
          </ul>
        </Section>

        <Section title="3. Security of Data">
          <p>The security of your data is important to us, but remember that no method of transmission over the Internet, or method of electronic storage is 100% secure. While we strive to use commercially acceptable means to protect your Personal Data, we cannot guarantee its absolute security.</p>
        </Section>

        <Section title="4. Third-Party Services">
          <p>We may employ third party companies and individuals to facilitate our Service (e.g., Payment Gateways like Razorpay, Google Maps API). These third parties have access to your Personal Data only to perform these tasks on our behalf.</p>
        </Section>
      </div>
    </div>
  );
};

const Section = ({ title, children }) => (
  <section>
    <h2 className="text-xl font-bold text-gray-900 mb-3">{title}</h2>
    <div className="leading-relaxed space-y-2">{children}</div>
  </section>
);

export default Privacy;