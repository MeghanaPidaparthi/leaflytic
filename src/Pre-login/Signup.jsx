import React from "react";
import google from "../assets/google.svg";
import facebook from "../assets/facebook.svg";
import apple from "../assets/apple.svg";
import signup from "../assets/signup.jpg";

const SignUp = () => {
  return (
    <div className="flex h-screen">
      {/* Left Side - Sign Up Form */}
      <div className="w-1/2 flex flex-col justify-center items-center px-12">
        <div className="max-w-md w-full">
          <h2 className="text-4xl font-bold text-[#343434]">Join Us Today!</h2>
          <p className="mt-4 text-lg font-medium text-[#4b4b4b]">
            Create your account
          </p>

          {/* Sign-Up Form */}
          <form className="mt-6 space-y-6">
            {/* Email Input */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-[#4b4b4b]"
              >
                Email
              </label>
              <input
                type="email"
                id="email"
                className="mt-1 block w-full rounded-md border border-[#eaeaea] bg-[#f7f7f7] px-4 py-2 text-[#343434] focus:border-[#013220] focus:ring-[#013220]"
                placeholder="example@gmail.com"
              />
            </div>

            {/* Password Input */}
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-[#4b4b4b]"
              >
                Password
              </label>
              <input
                type="password"
                id="password"
                className="mt-1 block w-full rounded-md border border-[#eaeaea] bg-[#f7f7f7] px-4 py-2 text-[#343434] focus:border-[#013220] focus:ring-[#013220]"
                placeholder="********"
              />
            </div>

            {/* Confirm Password Input */}
            <div>
              <label
                htmlFor="confirm-password"
                className="block text-sm font-medium text-[#4b4b4b]"
              >
                Confirm Password
              </label>
              <input
                type="password"
                id="confirm-password"
                className="mt-1 block w-full rounded-md border border-[#eaeaea] bg-[#f7f7f7] px-4 py-2 text-[#343434] focus:border-[#013220] focus:ring-[#013220]"
                placeholder="********"
              />
            </div>

            {/* Sign Up Button */}
            <button
              type="submit"
              className="w-full rounded-md bg-[#013220] py-2 text-white text-lg font-semibold hover:bg-opacity-90"
            >
              Sign Up
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-8 flex items-center">
            <div className="flex-grow border-t border-gray-300"></div>
            <span className="mx-4 text-sm text-[#4b4b4b]">Or Sign Up with</span>
            <div className="flex-grow border-t border-gray-300"></div>
          </div>

          {/* OAuth Buttons */}
          <div className="flex justify-center space-x-4">
            {/* Google */}
            <button
              className="flex items-center justify-center w-12 h-12 rounded-full border border-gray-300 shadow-md bg-[#f7f7f7] hover:bg-[#eaeaea]"
              aria-label="Sign Up with Google"
            >
              <img src={google} alt="Google" className="w-6 h-6" />
            </button>
            {/* Facebook */}
            <button
              className="flex items-center justify-center w-12 h-12 rounded-full border border-gray-300 shadow-md bg-[#f7f7f7] hover:bg-[#eaeaea]"
              aria-label="Sign Up with Facebook"
            >
              <img src={facebook} alt="Facebook" className="w-6 h-6" />
            </button>
            {/* Apple */}
            <button
              className="flex items-center justify-center w-12 h-12 rounded-full border border-gray-300 shadow-md bg-[#f7f7f7] hover:bg-[#eaeaea]"
              aria-label="Sign Up with Apple"
            >
              <img src={apple} alt="Apple" className="w-6 h-6" />
            </button>
          </div>

          {/* Already Have an Account */}
          <p className="mt-6 text-center text-sm text-[#4b4b4b]">
            Already have an account?{" "}
            <a href="/login" className="text-[#013220] font-semibold hover:underline">
              Log in
            </a>
          </p>
        </div>
      </div>

      {/* Right Side - Image */}
      <div className="w-1/2">
        <img
          src={signup}
          alt="Sign Up"
          className="h-full w-full object-cover"
        />
      </div>
    </div>
  );
};

export default SignUp;
