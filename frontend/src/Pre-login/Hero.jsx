import React from "react";
import BackgroundImage from "../assets/background.png"; // Adjust the path based on your project structure

const Hero = () => {
  return (
    <div
      className="relative bg-cover bg-center h-screen flex items-center justify-center"
      style={{
        backgroundImage: `url(${BackgroundImage})`,
      }}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-black bg-opacity-50"></div>

      {/* Content */}
      <div className="relative z-10 text-center px-6">
        <h1 className="text-white font-heading text-5xl md:text-6xl font-bold mb-4">
          Caring for Plants, Made Intelligent.
        </h1>
        <p className="text-gray-200 font-body text-lg md:text-xl mb-8">
          Diagnose issues, track growth, and discover expert tips—all in one place.
        </p>

        {/* Buttons */}
        <div className="flex justify-center space-x-4">
          <button className="bg-white text-black px-6 py-2 rounded-lg text-lg font-medium hover:bg-gray-100 transition">
            Get Started
          </button>
          <button className="px-6 py-2 border border-white text-white rounded-md text-lg font-medium hover:bg-white hover:text-black transition">
            Learn More
          </button>
        </div>
      </div>
    </div>
  );
};

export default Hero;
