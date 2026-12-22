import { useEffect, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import api from "../services/api";

function MembershipPlans() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    duration: "",
    price: "",
    description: "",
    status: "Active",
  });

  // Fetch membership plans
  const fetchPlans = async () => {
    try {
      const response = await api.get("/membership-plans");
      setPlans(response.data.plans || []);
    } catch (error) {
      console.error("Error fetching plans:", error);
      setError(
        error.response?.data?.message ||
          "Unable to load membership plans. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  // Handle form input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      name: "",
      duration: "",
      price: "",
      description: "",
      status: "Active",
    });

    setEditingId(null);
    setError("");
    setMessage("");
  };

  // Add or update membership plan
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    const planName = formData.name.trim();

    if (!/^[a-zA-Z0-9][a-zA-Z0-9\s-]{1,49}$/.test(planName)) {
      setError(
        "Plan name must contain 2-50 characters and only letters, numbers, spaces, or hyphens.",
      );
      return;
    }

    const duration = Number(formData.duration);

    if (
      formData.duration === "" ||
      !Number.isInteger(duration) ||
      duration < 1
    ) {
      setError("Duration must be a whole number greater than zero.");
      return;
    }

    const price = Number(formData.price);

    if (formData.price === "" || !Number.isFinite(price) || price <= 0) {
      setError("Plan price must be greater than zero.");
      return;
    }

    const planData = {
      ...formData,
      name: planName,
      duration,
      price,
      description: formData.description.trim(),
    };

    try {
      if (editingId) {
        await api.put(`/membership-plans/${editingId}`, planData);
        setMessage("Membership plan updated successfully!");
      } else {
        await api.post("/membership-plans", planData);
        setMessage("Membership plan added successfully!");
      }

      setFormData({
        name: "",
        duration: "",
        price: "",
        description: "",
        status: "Active",
      });

      setEditingId(null);
      await fetchPlans();
    } catch (error) {
      console.error("Error saving plan:", error);
      setError(
        error.response?.data?.message || "Unable to save membership plan.",
      );
    }
  };

  // Edit membership plan
  const handleEdit = (plan) => {
    setError("");
    setMessage("");

    setFormData({
      name: plan.name,
      duration: String(plan.duration),
      price: String(plan.price),
      description: plan.description || "",
      status: plan.status,
    });

    setEditingId(plan._id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Delete membership plan
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this membership plan?",
    );

    if (!confirmDelete) return;

    setError("");
    setMessage("");

    try {
      await api.delete(`/membership-plans/${id}`);
      setMessage("Membership plan deleted successfully!");
      await fetchPlans();
    } catch (error) {
      console.error("Error deleting plan:", error);
      setError(
        error.response?.data?.message || "Unable to delete membership plan.",
      );
    }
  };

  // Search membership plans
  const filteredPlans = plans.filter((plan) =>
    plan.name.toLowerCase().includes(search.toLowerCase().trim()),
  );

  const activePlans = plans.filter((plan) => plan.status === "Active").length;

  const inactivePlans = plans.filter(
    (plan) => plan.status === "Inactive",
  ).length;

  const averagePrice =
    plans.length > 0
      ? plans.reduce((total, plan) => total + Number(plan.price || 0), 0) /
        plans.length
      : 0;

  const formatPrice = (price) =>
    Number(price || 0).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    });

  return (
    <DashboardLayout>
      <div className="premium-plans">
        {/* Page Header */}
        <div className="premium-plans-header">
          <div>
            <span className="premium-plans-eyebrow">MEMBERSHIP MANAGEMENT</span>
            <h1>Membership Plans</h1>
            <p>Manage membership packages, duration and pricing.</p>
          </div>

          <div className="premium-plans-header-icon">✦</div>
        </div>

        {/* Success and Error Messages */}
        {message && (
          <div className="premium-plans-alert success">
            <span>✓</span>
            {message}
          </div>
        )}

        {error && (
          <div className="premium-plans-alert error">
            <span>!</span>
            {error}
          </div>
        )}

        {/* Summary Cards */}
        <div className="premium-plans-stats">
          <div className="premium-plans-stat-card">
            <div className="premium-plans-stat-top">
              <span className="premium-plans-stat-label">TOTAL PLANS</span>
              <span className="premium-plans-stat-icon">▤</span>
            </div>
            <h2>{plans.length}</h2>
            <p>All membership packages</p>
          </div>

          <div className="premium-plans-stat-card">
            <div className="premium-plans-stat-top">
              <span className="premium-plans-stat-label">ACTIVE PLANS</span>
              <span className="premium-plans-stat-icon">✓</span>
            </div>
            <h2>{activePlans}</h2>
            <p>Currently available plans</p>
          </div>

          <div className="premium-plans-stat-card">
            <div className="premium-plans-stat-top">
              <span className="premium-plans-stat-label">INACTIVE PLANS</span>
              <span className="premium-plans-stat-icon">○</span>
            </div>
            <h2>{inactivePlans}</h2>
            <p>Currently unavailable plans</p>
          </div>

          <div className="premium-plans-stat-card">
            <div className="premium-plans-stat-top">
              <span className="premium-plans-stat-label">AVERAGE PRICE</span>
              <span className="premium-plans-stat-icon">₹</span>
            </div>
            <h2>₹{formatPrice(averagePrice)}</h2>
            <p>Average price per plan</p>
          </div>
        </div>

        {/* Add / Edit Form */}
        <div className="premium-plans-form-card">
          <div className="premium-plans-section-heading">
            <div>
              <span className="premium-plans-eyebrow">
                {editingId ? "EDIT PACKAGE" : "NEW PACKAGE"}
              </span>
              <h2>
                {editingId
                  ? "Update Membership Plan"
                  : "Create a Membership Plan"}
              </h2>
              <p>Enter the details below to configure a membership package.</p>
            </div>

            <div className="premium-plans-heading-icon">＋</div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="premium-plans-form-grid">
              <div className="premium-plans-field">
                <label htmlFor="plan-name">Plan Name</label>
                <input
                  id="plan-name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Monthly Premium"
                  maxLength="50"
                  required
                />
              </div>

              <div className="premium-plans-field">
                <label htmlFor="plan-duration">Duration (Months)</label>
                <input
                  id="plan-duration"
                  type="number"
                  name="duration"
                  value={formData.duration}
                  onChange={handleChange}
                  placeholder="e.g. 6"
                  min="1"
                  step="1"
                  required
                />
              </div>

              <div className="premium-plans-field">
                <label htmlFor="plan-price">Price (₹)</label>
                <input
                  id="plan-price"
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="e.g. 5000"
                  min="0.01"
                  step="0.01"
                  required
                />
              </div>

              <div className="premium-plans-field">
                <label htmlFor="plan-status">Plan Status</label>
                <select
                  id="plan-status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div className="premium-plans-field full-width">
                <label htmlFor="plan-description">Description</label>
                <textarea
                  id="plan-description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe the benefits included in this membership..."
                  rows="3"
                />
              </div>
            </div>

            <div className="premium-plans-form-actions">
              <button type="submit" className="premium-plans-primary-btn">
                {editingId ? "Save Changes" : "Create Plan"}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="premium-plans-cancel-btn"
                  onClick={resetForm}
                >
                  Cancel Editing
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Membership Plans List */}
        <div className="premium-plans-list-section">
          <div className="premium-plans-list-heading">
            <div>
              <span className="premium-plans-eyebrow">YOUR PACKAGES</span>
              <h2>All Membership Plans</h2>
              <p>Browse and manage your available gym packages.</p>
            </div>

            <input
              type="text"
              className="premium-plans-search"
              placeholder="Search membership plans..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {loading ? (
            <div className="premium-plans-empty">
              <div className="premium-plans-loader" />
              <h3>Loading membership plans</h3>
              <p>Please wait while we fetch your records.</p>
            </div>
          ) : filteredPlans.length > 0 ? (
            <div className="premium-plans-grid">
              {filteredPlans.map((plan, index) => (
                <div className="premium-plan-card" key={plan._id}>
                  <div className="premium-plan-card-top">
                    <span className="premium-plan-number">
                      PLAN {String(index + 1).padStart(2, "0")}
                    </span>

                    <span
                      className={`premium-plan-status ${plan.status.toLowerCase()}`}
                    >
                      <span className="premium-plan-status-dot" />
                      {plan.status}
                    </span>
                  </div>

                  <div className="premium-plan-card-content">
                    <h3>{plan.name}</h3>

                    <div className="premium-plan-price">
                      <span>₹</span>
                      {formatPrice(plan.price)}
                    </div>

                    <p className="premium-plan-duration">
                      <span>◷</span>
                      {plan.duration} {plan.duration === 1 ? "Month" : "Months"}
                    </p>

                    <p className="premium-plan-description">
                      {plan.description ||
                        "No description provided for this plan."}
                    </p>
                  </div>

                  <div className="premium-plan-card-actions">
                    <button
                      type="button"
                      className="premium-plan-edit-btn"
                      onClick={() => handleEdit(plan)}
                    >
                      Edit Plan
                    </button>

                    <button
                      type="button"
                      className="premium-plan-delete-btn"
                      onClick={() => handleDelete(plan._id)}
                      aria-label={`Delete ${plan.name}`}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="premium-plans-empty">
              <div className="premium-plans-empty-icon">▤</div>
              <h3>No membership plans found</h3>
              <p>
                {search
                  ? "Try another search term."
                  : "Create your first membership plan using the form above."}
              </p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

export default MembershipPlans;
