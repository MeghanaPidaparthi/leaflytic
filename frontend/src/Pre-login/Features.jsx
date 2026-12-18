import React from "react";
//import featureImage from "../assets/features.jpg"; // Replace with the actual image path
import { FaCloudSun, FaSeedling, FaTrophy } from "react-icons/fa";

export default function Features() {
  const features = [
    {
      icon: <FaCloudSun className="text-[#013220] text-5xl" />,
      title: "Weather Integration",
      description:
        "Stay informed with real-time weather updates and alerts to protect your plants.",
    },
    {
      icon: <FaSeedling className="text-[#013220] text-5xl" />,
      title: "Companion Plant Recommendations",
      description:
        "Discover the best plant combinations to maximize growth and sustainability.",
    },
    
  ];

  return (
    <div className="min-h-screen bg-[#f7f7f7] flex flex-col items-center">
      <div className="w-full max-w-6xl px-6 md:px-12 py-12">
        {/* Hero Section */}
        <div className="text-center">
          <h1 className="text-4xl font-bold text-[#013220] mb-6">
            Discover the Features of Leaflytic
          </h1>
          <p className="text-gray-700 text-lg mb-10 leading-relaxed">
            Leaflytic offers innovative tools and insights for plant lovers,
            making it easier to care for your plants and connect with nature.
          </p>
          {/*<img
            src={featureImage}
            alt="Features"
            className="w-full h-auto rounded-lg shadow-md"
          />*/}
        </div>

        {/* Features Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12">
          {features.map((feature, index) => (
            <div
              key={index}
              className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transform hover:-translate-y-2 transition-all duration-300"
            >
              <div className="flex justify-center mb-4">{feature.icon}</div>
              <h2 className="text-2xl font-semibold text-[#013220] mb-2 text-center">
                {feature.title}
              </h2>
              <p className="text-gray-600 text-center">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
