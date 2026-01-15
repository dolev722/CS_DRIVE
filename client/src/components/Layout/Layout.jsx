import React from 'react';
import TopNav from './TopNav';
import SideNav from './SideNav';
import './Layout.css';

// layout wrapper - combines topnav, sidenav, and main content area
// follows single responsibility - just layout composition
const Layout = ({ children }) => {
  return (
    <div className="app-container">
      <TopNav />
      <div className="main-container">
        <SideNav />
        <main className="content-area">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
