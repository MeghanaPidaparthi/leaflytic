import React from "react";

const AboutUs = () => {
  return (
    <div className="bg-[#eceaea] py-16 px-8">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center md:items-start">
        {/* Title */}
        <div className="md:w-1/3">
          <h2 className="text-4xl md:text-5xl font-aboreto text-left mb-6 md:mb-0">
            ABOUT US
          </h2>
        </div>

        {/* Paragraph */}
        <div className="md:w-2/3">
          <p className="text-lg md:text-xl font-inter text-gray-700 text-left leading-relaxed">
            At <span className="font-semibold">Leaflytic</span>, we believe that
            every plant deserves the best care. Our intelligent plant health
            analyzer helps you diagnose, monitor, and nurture your plants with
            ease. Whether you're a seasoned gardener or a first-time plant parent,{" "}
            <span className="font-semibold">Leaflytic</span> provides
            personalized insights to ensure your plants thrive. Stay informed with
            weather alerts, track your plant's health, and enjoy the rewards of a
            flourishing garden—powered by AI.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AboutUs;
