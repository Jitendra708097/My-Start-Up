
import { FaRocket, FaHandshake, FaLeaf } from 'react-icons/fa';

const About = () => {
  return (
    <div className="bg-white min-h-screen font-sans text-gray-800">
      {/* Hero Section */}
      <div className="bg-emerald-50 py-20 text-center px-4">
        <h1 className="text-4xl md:text-5xl font-bold text-emerald-900 mb-6">
          Your Trusted Local, Now Digital
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          We bridge the gap between neighborhood stores and modern consumers. 
          Fast, fresh, and friendly delivery that supports your community.
        </p>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Mission & Vision Grid */}
        <div className="grid md:grid-cols-3 gap-10 mb-20">
          <Card 
            icon={<FaRocket className="text-4xl text-emerald-600" />}
            title="Our Mission"
            desc="To democratize e-commerce for local shopkeepers, providing them with the tech tools to compete with giants while giving customers 10-minute delivery."
          />
          <Card 
            icon={<FaHandshake className="text-4xl text-emerald-600" />}
            title="Our Vision"
            desc="A world where every neighborhood store is a digital micro-warehouse, creating a sustainable, community-driven economy."
          />
          <Card 
            icon={<FaLeaf className="text-4xl text-emerald-600" />}
            title="Sustainability"
            desc="We prioritize electric vehicles and bicycle fleets to ensure our carbon footprint remains as small as our delivery radius."
          />
        </div>

        {/* Founder Section */}
        <div className="bg-gray-900 text-white rounded-3xl overflow-hidden shadow-xl flex flex-col md:flex-row items-center">
          <div className="md:w-1/2 h-64 md:h-96 relative">
            <img 
              src="https://images.unsplash.com/photo-1560250097-0b93528c311a?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" 
              alt="Founder" 
              className="absolute inset-0 w-full h-full object-cover"
            />
          </div>
          <div className="md:w-1/2 p-10 md:p-16">
            <h3 className="text-green-400 font-bold tracking-wider uppercase text-sm mb-2">The Founder</h3>
            <h2 className="text-3xl font-bold mb-4">Jitendra</h2>
            <p className="text-gray-300 leading-relaxed mb-6">
              "I started aPniDukaan because I saw my college first year good shops for food struggling to keep up with apps.
              And Students are struggling to get food delivered fast from their favorite local spots with reasonable prices. 
              So I envisioned a platform that empowers local shopkeepers with cutting-edge technology, enabling them to thrive in the digital age.
              40-minute delivery isn't just about speed; it's about reconnecting communities with their neighborhood stores.
              We aren't just a delivery company; we are a technology partner for the backbone of our economy—the small business owner."
            </p>
            <div className="flex gap-4">
               {/* Signature or Socials could go here */}
               <span className="font-handwriting text-2xl text-white opacity-80">Jitendra</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Helper Card Component
const Card = ({ icon, title, desc }) => (
  <div className="p-8 border border-gray-100 rounded-2xl shadow-sm hover:shadow-md transition-shadow bg-white text-center">
    <div className="flex justify-center mb-4">{icon}</div>
    <h3 className="text-xl font-bold mb-3 text-gray-900">{title}</h3>
    <p className="text-gray-500 leading-relaxed">{desc}</p>
  </div>
);

export default About;