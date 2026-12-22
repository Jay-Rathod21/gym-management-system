import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import "./Public.css";

function MembershipPlans() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const response = await api.get("/public/membership-plans");
        setPlans(response.data.plans || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load membership plans. Please try again.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPlans();
  }, []);

  return (
    <div className="public-home">
      <section className="public-hero">
        <div className="public-hero-content">
          <span className="public-eyebrow">FITLIFE MEMBERSHIP</span>
          <h1>
            INVEST IN
            <br />
            <span>YOURSELF.</span>
          </h1>
          <p>
            Choose a membership that matches your fitness journey. Start
            building strength, confidence, and healthier habits with FITLIFE.
          </p>
          <div className="public-hero-actions">
            <a href="#available-plans" className="public-primary-button">
              Explore Plans
            </a>
          </div>
        </div>

        <div className="public-hero-image">
          <div className="public-image-overlay">
            YOUR GOALS. YOUR MEMBERSHIP.
          </div>
        </div>
      </section>

      <section
        className="public-features public-plans-section"
        id="available-plans"
      >
        <div className="public-section-heading">
          <span className="public-eyebrow">CHOOSE YOUR PLAN</span>
          <h2>
            MEMBERSHIP <span>PLANS.</span>
          </h2>
        </div>

        {loading ? (
          <p className="public-status-message">Loading membership plans...</p>
        ) : error ? (
          <p className="public-status-message public-error">{error}</p>
        ) : plans.length === 0 ? (
          <p className="public-status-message">
            No active membership plans are currently available. Please check
            back soon.
          </p>
        ) : (
          <div className="public-plans-grid">
            {plans.map((plan) => (
              <article className="public-plan-card" key={plan._id}>
                <span className="public-plan-label">FITLIFE MEMBERSHIP</span>

                <h3>{plan.name}</h3>

                <div className="public-plan-price">
                  <span>₹</span>
                  {Number(plan.price).toLocaleString("en-IN")}
                </div>

                <p className="public-plan-duration">
                  {plan.duration}{" "}
                  {Number(plan.duration) === 1 ? "Month" : "Months"}
                </p>

                <p className="public-plan-description">
                  {plan.description ||
                    "A membership plan to support your fitness journey."}
                </p>

                <div className="public-plan-divider"></div>

                <ul>
                  <li>Access to gym facilities</li>
                  <li>Fitness-focused environment</li>
                  <li>Support for your fitness journey</li>
                </ul>

                <Link
                  to="/member-register"
                  className="public-primary-button public-plan-button"
                >
                  Join Now
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="public-cta">
        <span className="public-eyebrow">YOUR NEXT CHAPTER</span>
        <h2>
          START STRONG.
          <br />
          STAY CONSISTENT.
        </h2>
        <p>
          Your fitness journey begins with one decision. Make it today with
          FITLIFE.
        </p>
        <Link to="/member-register" className="public-primary-button">
          Register Now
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

export default MembershipPlans;
