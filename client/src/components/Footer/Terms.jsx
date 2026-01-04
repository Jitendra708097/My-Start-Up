

const Terms = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16 font-sans text-gray-700">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Terms and Conditions</h1>
      <p className="text-sm text-gray-500 mb-10">Last updated: December 2023</p>

      <div className="space-y-8">
        <Section title="1. Introduction">
          <p>Welcome to HyperLocal. These Terms and Conditions govern your use of our website and mobile application. By accessing or using the Service, you agree to be bound by these Terms.</p>
        </Section>

        <Section title="2. Accounts">
          <p>When you create an account with us, you must provide us information that is accurate, complete, and current at all times. Failure to do so constitutes a breach of the Terms, which may result in immediate termination of your account on our Service.</p>
        </Section>

        <Section title="3. Orders and Cancellations">
          <p>We reserve the right to refuse or cancel your order at any time for certain reasons including but not limited to: product or service availability, errors in the description or price of the product or service, error in your order or other reasons.</p>
        </Section>

        <Section title="4. Intellectual Property">
          <p>The Service and its original content, features and functionality are and will remain the exclusive property of HyperLocal and its licensors. The Service is protected by copyright, trademark, and other laws of both the India and foreign countries.</p>
        </Section>

        <Section title="5. Contact Us">
          <p>If you have any questions about these Terms, please contact us at legal@hyperlocal.com.</p>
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

export default Terms;