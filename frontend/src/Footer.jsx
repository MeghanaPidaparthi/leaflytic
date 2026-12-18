import React, { Component } from 'react';
import logo from "./assets/logo.svg"
class Footer extends Component {
  render() {
    return (
      <footer className="bg-[#fff] text-[#000] py-6">
        <div className="container mx-auto flex flex-col items-center justify-between sm:flex-row px-6">
          
          <div className="flex items-center space-x-2">
          <a href="/"><img src={logo} alt="logo" className="h-10"/></a>
            
          </div>

          {/* Rights Reserved */}
          <p className="mt-4 text-sm sm:mt-0">
            © {new Date().getFullYear()} Leaflytic. All rights reserved.
          </p>
        </div>
      </footer>
    );
  }
}

export default Footer;
