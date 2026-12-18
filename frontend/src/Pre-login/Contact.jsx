import React from "react";

export default function ContactForm() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#f7f7f7]">
      <h2 className="text-3xl font-bold text-gray-800 mb-6">Contact Us</h2>
      <form className="w-full max-w-md bg-white p-6 rounded-lg shadow-lg">
        <div className="mb-4">
          <label htmlFor="name" className="block text-sm font-medium text-gray-700">
            Name
          </label>
          <input
            type="text"
            id="name"
            placeholder="Your Name"
            className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-[#013220] focus:border-[#013220] sm:text-sm"
          />
        </div>
        <div className="mb-4">
          <label htmlFor="email" className="block text-sm font-medium text-gray-700">
            Email
          </label>
          <input
            type="email"
            id="email"
            placeholder="Your Email"
            className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-[#013220] focus:border-[#013220] sm:text-sm"
          />
        </div>
        <div className="mb-4">
          <label htmlFor="message" className="block text-sm font-medium text-gray-700">
            Message
          </label>
          <textarea
            id="message"
            placeholder="Your Message"
            rows="4"
            className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-[#013220] focus:border-[#013220] sm:text-sm"
          />
        </div>
        <button
          type="submit"
          className="w-full bg-[#013220] text-white px-4 py-2 rounded-md hover:bg-opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#013220]"
        >
          Submit
        </button>
      </form>
      <a
        href="/"
        className="mt-6 text-[#013220] font-medium hover:underline"
      >
        Go to Home Page
      </a>
    </div>
  );
}
