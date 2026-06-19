import React from 'react';
import Navbar from '../Navbar/Navbar';
import AboutPage from '../About/About';
import ContactPage from '../Contact/Contact';
import HelpdeskPage from '../Helpdesk/Helpdesk';
import './Homepage.css';

const HomePage = () => {
  return (
    <div className="homepage">
      <Navbar />
      <main className="main">
        <div className="content">
          <h1 className="devanagari">संवेदना</h1>
          <h2 style={{ color: 'white' }}>LANGUAGE</h2>
          <p className="subHeading">THAT EVOKES FEELING</p>
          <p className="description">
            <b>संकेत भाषा से न केवल आवाज़, बल्कि भावनाओं को भी सुन सकते हैं।</b>
          </p>
        </div>
        <div className="imageContainer">
          {/* Hero image placeholder */}
        </div>
      </main>
      <section id="about-section">
        <AboutPage />
      </section>
      <section id="contact-section">
        <ContactPage />
      </section>
      <section id="helpdesk-section">
        <HelpdeskPage />
      </section>
    </div>
  );
};

export default HomePage;
