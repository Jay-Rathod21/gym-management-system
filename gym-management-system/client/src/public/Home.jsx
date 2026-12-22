import React from "react";
import { Link } from "react-router-dom";
import "./Public.css";

function Home() {
  return (
    <div className="public-home">
      {/* Hero Section */}
      <section className="public-hero">
        <div className="public-hero-content">
          <span className="public-eyebrow">WELCOME TO FITLIFE</span>

          <h1>
            BUILD YOUR
            <br />
            <span>STRONGER</span> SELF.
          </h1>

          <p>
            Transform your body, strengthen your mind, and become the best
            version of yourself. Your fitness journey starts here.
          </p>

          <div className="public-hero-actions">
            <Link to="/member-register" className="public-primary-button">
              Join FITLIFE
            </Link>

            <Link to="/membership-plans" className="public-secondary-button">
              Explore Plans
            </Link>
          </div>

          <div className="public-hero-stats">
            <div>
              <h3>100%</h3>
              <span>Commitment</span>
            </div>

            <div>
              <h3>24/7</h3>
              <span>Mindset</span>
            </div>

            <div>
              <h3>01</h3>
              <span>Your Journey</span>
            </div>
          </div>
        </div>

        <div className="public-hero-image">
          <div className="public-image-overlay">
            <span>STRONGER EVERY DAY</span>
          </div>
        </div>
      </section>

      {/* Introduction Section */}
      <section className="public-intro">
        <div className="public-section-heading">
          <span className="public-eyebrow">ABOUT FITLIFE</span>

          <h2>
            MORE THAN A GYM.
            <br />
            <span>A BETTER LIFESTYLE.</span>
          </h2>
        </div>

        <p>
          FITLIFE is dedicated to helping people achieve their fitness goals
          through effective training, supportive guidance, and a motivating
          environment.
        </p>

        <Link to="/about" className="public-text-link">
          Discover Our Story →
        </Link>
      </section>

      {/* Services Section */}
      <section className="public-features">
        <div className="public-section-heading">
          <span className="public-eyebrow">WHAT WE OFFER</span>
          <h2>TRAIN WITH PURPOSE.</h2>
        </div>

        <div className="public-feature-grid">
          <article className="public-feature-card">
            <span>01</span>
            <h3>Strength Training</h3>
            <p>
              Build strength and improve your physical performance with
              structured workouts.
            </p>
          </article>

          <article className="public-feature-card">
            <span>02</span>
            <h3>Personal Training</h3>
            <p>
              Get focused guidance and personalized support to reach your
              fitness goals.
            </p>
          </article>

          <article className="public-feature-card">
            <span>03</span>
            <h3>Fitness Development</h3>
            <p>
              Improve endurance, flexibility, and overall fitness through
              consistent training.
            </p>
          </article>
        </div>

        <Link to="/services" className="public-text-link">
          Explore All Services →
        </Link>
      </section>

      {/* Call to Action */}
      <section className="public-cta">
        <span className="public-eyebrow">YOUR TIME IS NOW</span>

        <h2>
          READY TO BECOME
          <br />
          YOUR STRONGEST SELF?
        </h2>

        <p>
          Take the first step towards a healthier and stronger lifestyle with
          FITLIFE.
        </p>

        <Link to="/member-register" className="public-primary-button">
          Start Your Journey
        </Link>
      </section>

      {/* Footer */}
      <footer className="public-footer">
        <div>
          <h3>FITLIFE</h3>
          <p>BUILD STRENGTH. BUILD CONFIDENCE.</p>
        </div>

        <p>© {new Date().getFullYear()} FITLIFE. All Rights Reserved.</p>
      </footer>
    </div>
  );
}

export default Home;
