
import React from "react";
import { Link } from "react-router-dom";
import "./Public.css";

function About() {
  return (
    <div className="public-home">
      <section className="public-hero">
        <div className="public-hero-content">
          <span className="public-eyebrow">OUR STORY</span>
          <h1>WE BUILD<br /><span>STRONGER</span> LIVES.</h1>
          <p>
            FITLIFE is more than a gym. It is a place where dedication,
            discipline, and determination come together to create a healthier
            lifestyle.
          </p>
          <div className="public-hero-actions">
            <Link to="/member-register" className="public-primary-button">
              Join Our Community
            </Link>
            <Link to="/services" className="public-secondary-button">
              Explore Services
            </Link>
          </div>
        </div>

        <div className="public-hero-image">
          <div className="public-image-overlay">
            YOUR FITNESS. YOUR JOURNEY.
          </div>
        </div>
      </section>

      <section className="public-intro">
        <div className="public-section-heading">
          <span className="public-eyebrow">WHO WE ARE</span>
          <h2>OUR PASSION.<br /><span>YOUR PROGRESS.</span></h2>
        </div>

        <p>
          At FITLIFE, we believe fitness is not just about physical appearance.
          It is about building confidence, improving health, developing
          discipline, and creating habits that last a lifetime.
          <br /><br />
          Our goal is to provide a motivating fitness environment where
          individuals can work towards their personal goals through
          consistent training and supportive guidance.
        </p>
      </section>

      <section className="public-features">
        <div className="public-section-heading">
          <span className="public-eyebrow">WHAT DRIVES US</span>
          <h2>OUR CORE VALUES.</h2>
        </div>

        <div className="public-feature-grid">
          <article className="public-feature-card">
            <span>01</span>
            <h3>Discipline</h3>
            <p>
              We believe consistent effort and dedication are the foundation
              of every successful fitness journey.
            </p>
          </article>

          <article className="public-feature-card">
            <span>02</span>
            <h3>Commitment</h3>
            <p>
              We encourage every member to stay focused and committed
              to achieving meaningful progress.
            </p>
          </article>

          <article className="public-feature-card">
            <span>03</span>
            <h3>Community</h3>
            <p>
              We aim to create a positive and motivating environment
              where everyone feels welcome.
            </p>
          </article>
        </div>
      </section>

      <section className="public-cta">
        <span className="public-eyebrow">TAKE THE FIRST STEP</span>
        <h2>YOUR JOURNEY<br />STARTS HERE.</h2>
        <p>
          Make a commitment to yourself and begin building a stronger,
          healthier lifestyle with FITLIFE.
        </p>
        <Link to="/member-register" className="public-primary-button">
          Become a Member
        </Link>
      </section>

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

export default About;
