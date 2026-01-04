
import { FaPhoneAlt, FaEnvelope, FaMapMarkerAlt, FaTwitter, FaLinkedin, FaInstagram } from 'react-icons/fa';
import { useForm } from "react-hook-form"
import axiosClient from '../../api/axios';
import { useState } from 'react';

const Contact = () => {
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const onSubmit = async(data) => {
    console.log(data);
    if(loading) return;
    const response = await axiosClient.post('/user/contact', data);
    alert(response.data.message);
    reset();
    setLoading(false);
    
    // Here you can handle form submission, e.g., send data to the server
  };



  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-gray-800">
      <div className="text-center mb-16">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Get in Touch</h1>
        <p className="text-gray-500">Have a question or want to partner with us? We'd love to hear from you.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-12 items-start">
        
        {/* Contact Info */}
        <div className="bg-emerald-900 text-white p-10 rounded-2xl shadow-lg">
          <h2 className="text-2xl font-bold mb-6">Contact Information</h2>
          <p className="text-emerald-100 mb-8">Fill up the form or contact us directly via these channels.</p>
          
          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <FaPhoneAlt className="mt-1 text-emerald-400" />
              <span>+91 7080974123</span>
            </div>
            <div className="flex items-start gap-4">
              <FaEnvelope className="mt-1 text-emerald-400" />
              <span>aPniDukaan4123@gmail.com</span>
            </div>
            <div className="flex items-start gap-4">
              <FaMapMarkerAlt className="mt-1 text-emerald-400" />
              <span>HRIT UNIVERSITY, Morta,<br />Ghaziabad, UP 201203</span>
            </div>
          </div>

          <div className="mt-12">
            <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-wider mb-4">Follow Us</h3>
            <div className="flex gap-4">
              <SocialIcon icon={<FaTwitter />} />
              <SocialIcon icon={<FaLinkedin />} />
              <SocialIcon icon={<FaInstagram />} />
            </div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
          <div className="space-y-6">

            {/* Name  */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
              <input 
                  type="text"
                  minLength={2}
                  maxLength={100}
                  required
                  {...register('name')}
                  className="w-full px-4 py-3 rounded-lg bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:bg-white focus:outline-none transition"
                  placeholder="John Doe"
               />
            </div>

            {/* Email  */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
              <input
               type="email"
                required
                {...register('email')}
                className="w-full px-4 py-3 rounded-lg bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:bg-white focus:outline-none transition"
                placeholder="john@example.com"
             />
            </div>

            {/* Phone  */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
              <input 
                 type="tel"
                  minLength={10}
                  maxLength={10}
                  required
                 {...register('phone')}
                 className="w-full px-4 py-3 rounded-lg bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:bg-white focus:outline-none transition"
                  placeholder="+91 7080974123"
             />
            </div>

            {/* Message  */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Message</label>
              <textarea 
                 rows="4"
                  required
                  minLength={10}
                  maxLength={1000}
                 {...register('message')}
                 className="w-full px-4 py-3 rounded-lg bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:bg-white focus:outline-none transition"
                 placeholder="How can we help you?">

              </textarea>
            </div>

            {/* Send Message Button */}
            <button
               type='submit'
               className="cursor-pointer w-full bg-emerald-600 text-white font-bold py-3 rounded-lg hover:bg-emerald-700 transition transform active:scale-95"
            >
              Send Message
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const SocialIcon = ({ icon }) => (
  <a href="#" className="w-10 h-10 rounded-full bg-emerald-800 flex items-center justify-center hover:bg-emerald-600 transition text-white">
    {icon}
  </a>
);

export default Contact;