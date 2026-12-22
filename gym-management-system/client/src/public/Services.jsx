import React from "react";
import { Link } from "react-router-dom";
import "./Public.css";

function Services() {
  const services = [
    {
      number: "01",
      title: "Strength Training",
      description:
        "Build muscle, improve strength, and develop physical performance through structured resistance training.",
      features: ["Weight Training", "Muscle Development", "Strength Building"],
    },
    {
      number: "02",
      title: "Personal Training",
      description:
        "Receive focused guidance and workout support designed around your individual fitness goals.",
      features: [
        "Individual Guidance",
        "Workout Planning",
        "Progress Tracking",
      ],
    },
    {
      number: "03",
      title: "Cardio Training",
      description:
        "Improve cardiovascular endurance, stamina, and overall fitness through regular cardio workouts.",
      features: [
        "Endurance Training",
        "Stamina Development",
        "Fitness Improvement",
      ],
    },
    {
      number: "04",
      title: "Weight Management",
      description:
        "Work towards your fitness goals with consistent exercise and healthy lifestyle habits.",
      features: ["Fitness Goals", "Activity Planning", "Lifestyle Improvement"],
    },
    {
      number: "05",
      title: "Functional Fitness",
      description:
        "Develop balance, flexibility, coordination, and strength for everyday physical activities.",
      features: ["Mobility", "Flexibility", "Body Coordination"],
    },
    {
      number: "06",
      title: "Fitness Development",
      description:
        "Build a consistent fitness routine and gradually improve your overall physical performance.",
      features: ["Regular Workouts", "Fitness Progress", "Healthy Habits"],
    },
  ];

  return (
    <div className="public-home">
      <section className="public-hero">
        <div className="public-hero-content">
          <span className="public-eyebrow">OUR SERVICES</span>
          <h1>
            TRAIN WITH
            <br />
            <span>PURPOSE.</span>
          </h1>
          <p>
            Discover fitness services designed to support your goals, challenge
            your limits, and help you become stronger every day.
          </p>
          <div className="public-hero-actions">
            <Link to="/member-register" className="public-primary-button">
              Join FITLIFE
            </Link>
            <Link to="/membership-plans" className="public-secondary-button">
              View Membership
            </Link>
          </div>
        </div>

        <div className="public-hero-image">
          <div className="public-image-overlay">TRAIN HARD. LIVE STRONG.</div>
        </div>
      </section>

      <section className="public-features public-services-section">
        <div className="public-section-heading">
          <span className="public-eyebrow">WHAT WE OFFER</span>
          <h2>
            FIND YOUR WAY
            <br />
            TO <span>FITNESS.</span>
          </h2>
        </div>

        <div className="public-feature-grid">
          {services.map((service) => (
            <article className="public-feature-card" key={service.number}>
              <span>{service.number}</span>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
              <ul className="public-service-list">
                {service.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="public-cta">
        <span className="public-eyebrow">MAKE YOUR MOVE</span>
        <h2>
          READY TO START
          <br />
          TRAINING?
        </h2>
        <p>
          Choose your membership and take the first step towards a stronger and
          healthier lifestyle.
        </p>
        <Link to="/membership-plans" className="public-primary-button">
          Explore Membership Plans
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

export default Services;
