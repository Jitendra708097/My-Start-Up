import React, { useState } from 'react';
import { FaChevronDown, FaChevronUp } from 'react-icons/fa';

const Faq = () => {
  const [activeIndex, setActiveIndex] = useState(null);

  const toggleFaq = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  const faqs = [
    {
      q: "How fast is the delivery?",
      a: "We aim for 15-30 minutes depending on your location and the store's preparation time. We use hyperlocal routing to ensure the fastest path."
    },
    {
      q: "Is there a minimum order value?",
      a: "No, there is no minimum order value! However, orders below ₹100 may attract a small delivery fee."
    },
    {
      q: "How can I become a partner shopkeeper?",
      a: "Click on the 'Partner Zone' link in the footer and select 'Shopkeeper Login'. You can register your shop by uploading your GST and FSSAI details."
    },
    {
      q: "What payment methods do you accept?",
      a: "We accept UPI (GPay, PhonePe), Credit/Debit Cards, and Net Banking."
    },
    {
      q: "What if I receive a damaged product?",
      a: "We have a 'No-Questions-Asked' refund policy for damaged goods. Simply report it in the app within 2 hours of delivery for an instant refund."
    }
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 py-20">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Frequently Asked Questions</h1>
        <p className="text-gray-500">Everything you need to know about the product and billing.</p>
      </div>

      <div className="space-y-4">
        {faqs.map((faq, index) => (
          <div key={index} className="border border-gray-200 rounded-lg bg-white overflow-hidden">
            <button 
              onClick={() => toggleFaq(index)}
              className="cursor-pointer w-full flex justify-between items-center p-5 text-left bg-white hover:bg-gray-50 transition"
            >
              <span className="font-semibold text-gray-800">{faq.q}</span>
              {activeIndex === index ? <FaChevronUp className="text-emerald-500"/> : <FaChevronDown className="text-gray-400"/>}
            </button>
            
            {activeIndex === index && (
              <div className="p-5 pt-0 text-gray-600 bg-gray-50 border-t border-gray-100">
                {faq.a}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Faq;