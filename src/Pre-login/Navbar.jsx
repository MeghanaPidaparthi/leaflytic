import React from "react";
import logo from "../assets/logo.svg"
const Navbar = () => {
  return (
    <nav className="bg-white shadow-md">
      <div className="container mx-auto flex items-center justify-between px-4 py-3">
        
        <div className="flex items-center">
        <a href="/"><img src={logo} alt="logo" className="h-10"/></a>
        </div>

        {/* Navigation Links */}
        <ul className="hidden md:flex space-x-6">
          <li>
            <a
              href="/about"
              className="text-lg font-heading text-black hover:text-green-700 transition"
            >
              About
            </a>
          </li>
          <li>
            <a
              href="/features"
              className="text-lg font-heading text-black hover:text-green-700 transition"
            >
              Features
            </a>
          </li>
          <li>
            <a
              href="/contact"
              className="text-lg font-heading text-black hover:text-green-700 transition"
            >
              Contact
            </a>
          </li>
        </ul>

        {/* Login/Signup Buttons */}
        <div className="hidden md:flex space-x-4">
         <a href="/login"> <button
            className="px-4 py-2 border text-black border-green-700 rounded-md hover:bg-green-700 hover:text-white transition"
          >
            Login
          </button></a>
         <a href="/sign-up"> <button
            className="px-4 py-2 bg-green-700 text-white rounded-md hover:bg-green-800 transition"
          >
            Sign Up
          </button></a>
        </div>

        {/* Mobile Menu Icon */}
        <div className="md:hidden">
          <button className="text-black focus:outline-none">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              className="h-6 w-6"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
