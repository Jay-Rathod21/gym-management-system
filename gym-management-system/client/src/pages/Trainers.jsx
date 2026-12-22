import { useEffect, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import api from "../services/api";

const initialForm = {
  name: "",
  email: "",
  phone: "",
  gender: "",
  age: "",
  specialization: "",
  experience: "",
  salary: "",
  status: "Active",
};

function Trainers() {
  const [trainers, setTrainers] = useState([]);
  const [formData, setFormData] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchTrainers = async () => {
    try {
      const response = await api.get("/trainers");
      setTrainers(response.data.trainers || []);
    } catch (err) {
      setError("Unable to load trainers.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrainers();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!/^[a-zA-Z\s]{2,50}$/.test(formData.name.trim())) {
      setError("Name must contain 2-50 characters and only letters.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(formData.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!/^[0-9]{10}$/.test(formData.phone.trim())) {
      setError("Phone number must contain exactly 10 digits.");
      return;
    }

    const age = Number(formData.age);

    if (!Number.isInteger(age) || age < 18 || age > 100) {
      setError("Age must be a whole number between 18 and 100.");
      return;
    }

    if (!formData.specialization.trim()) {
      setError("Please enter trainer specialization.");
      return;
    }

    const experience = Number(formData.experience);

    if (
      formData.experience === "" ||
      !Number.isInteger(experience) ||
      experience < 0 ||
      experience > 60
    ) {
      setError("Experience must be a whole number between 0 and 60.");
      return;
    }

    const salary = Number(formData.salary);

    if (formData.salary === "" || !Number.isFinite(salary) || salary <= 0) {
      setError("Monthly salary must be greater than zero.");
      return;
    }

    try {
      const trainerData = {
        ...formData,
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        specialization: formData.specialization.trim(),
        age,
        experience,
        salary,
      };

      if (editingId) {
        await api.put(`/trainers/${editingId}`, trainerData);
        setMessage("Trainer updated successfully!");
      } else {
        await api.post("/trainers", trainerData);
        setMessage("Trainer added successfully!");
      }

      setFormData(initialForm);
      setEditingId(null);
      setShowForm(false);
      await fetchTrainers();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save trainer.");
    }
  };

  const handleEdit = (trainer) => {
    setFormData({
      name: trainer.name,
      email: trainer.email,
      phone: trainer.phone,
      gender: trainer.gender,
      age: trainer.age,
      specialization: trainer.specialization,
      experience: trainer.experience,
      salary: trainer.salary,
      status: trainer.status,
    });

    setEditingId(trainer._id);
    setShowForm(true);
    setError("");
    setMessage("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this trainer?",
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      await api.delete(`/trainers/${id}`);
      setMessage("Trainer deleted successfully!");

      if (editingId === id) {
        setFormData(initialForm);
        setEditingId(null);
        setShowForm(false);
      }

      await fetchTrainers();
    } catch (err) {
      setError("Unable to delete trainer.");
    }
  };

  const handleCancel = () => {
    setFormData(initialForm);
    setEditingId(null);
    setShowForm(false);
    setError("");
    setMessage("");
  };

  const handleToggleForm = () => {
    if (showForm) {
      handleCancel();
      return;
    }

    setFormData(initialForm);
    setEditingId(null);
    setShowForm(true);
    setError("");
    setMessage("");
  };

  const filteredTrainers = trainers.filter((trainer) =>
    `${trainer.name} ${trainer.email} ${trainer.specialization}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase()),
  );

  const activeTrainers = trainers.filter(
    (trainer) => trainer.status === "Active",
  ).length;

  const inactiveTrainers = trainers.filter(
    (trainer) => trainer.status === "Inactive",
  ).length;

  const totalExperience = trainers.reduce(
    (total, trainer) => total + Number(trainer.experience || 0),
    0,
  );

  const averageExperience =
    trainers.length > 0 ? (totalExperience / trainers.length).toFixed(1) : "0";

  const formatSalary = (salary) =>
    Number(salary || 0).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    });

  return (
    <DashboardLayout>
      <div className="premium-trainers">
        {/* Page heading */}
        <div className="trainers-page-heading">
          <div>
            <span className="dashboard-eyebrow">TEAM MANAGEMENT</span>
            <h1>Our Trainers</h1>
            <p>
              Manage your fitness professionals, their expertise, and employment
              details.
            </p>
          </div>

          <button className="trainers-add-button" onClick={handleToggleForm}>
            <span>{showForm ? "×" : "+"}</span>
            {showForm ? "Close Form" : "Add Trainer"}
          </button>
        </div>

        {/* Feedback messages */}
        {message && <div className="success-message">{message}</div>}

        {error && <div className="error-message">{error}</div>}

        {/* Summary cards */}
        <section className="trainers-summary-grid">
          <div className="trainers-summary-card">
            <span className="trainers-summary-icon">✦</span>
            <div>
              <p>Total Trainers</p>
              <h3>{trainers.length}</h3>
            </div>
          </div>

          <div className="trainers-summary-card">
            <span className="trainers-summary-icon active">✓</span>
            <div>
              <p>Active Trainers</p>
              <h3>{activeTrainers}</h3>
            </div>
          </div>

          <div className="trainers-summary-card">
            <span className="trainers-summary-icon inactive">◷</span>
            <div>
              <p>Inactive Trainers</p>
              <h3>{inactiveTrainers}</h3>
            </div>
          </div>

          <div className="trainers-summary-card">
            <span className="trainers-summary-icon experience">★</span>
            <div>
              <p>Average Experience</p>
              <h3>
                {averageExperience} <small>yrs</small>
              </h3>
            </div>
          </div>
        </section>

        {/* Add/Edit form */}
        {showForm && (
          <section className="premium-trainer-form-card">
            <div className="premium-trainer-section-heading">
              <div>
                <span className="dashboard-eyebrow">TRAINER INFORMATION</span>
                <h2>{editingId ? "Edit Trainer" : "Add New Trainer"}</h2>
                <p>
                  {editingId
                    ? "Update this trainer's professional details."
                    : "Add a fitness professional to your gym team."}
                </p>
              </div>

              <div className="trainer-form-heading-icon">
                {editingId ? "✎" : "+"}
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="premium-trainer-form-grid">
                <div className="form-group">
                  <label htmlFor="trainer-name">Full Name</label>
                  <input
                    id="trainer-name"
                    name="name"
                    placeholder="Enter full name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="trainer-email">Email Address</label>
                  <input
                    id="trainer-email"
                    name="email"
                    type="email"
                    placeholder="Enter email address"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="trainer-phone">Phone Number</label>
                  <input
                    id="trainer-phone"
                    name="phone"
                    type="tel"
                    inputMode="numeric"
                    maxLength="10"
                    placeholder="Enter 10-digit phone number"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="trainer-gender">Gender</label>
                  <select
                    id="trainer-gender"
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="trainer-age">Age</label>
                  <input
                    id="trainer-age"
                    name="age"
                    type="number"
                    min="18"
                    max="100"
                    step="1"
                    placeholder="Enter age"
                    value={formData.age}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="trainer-specialization">Specialization</label>
                  <input
                    id="trainer-specialization"
                    name="specialization"
                    placeholder="e.g. Yoga, Strength Training"
                    value={formData.specialization}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="trainer-experience">Experience (Years)</label>
                  <input
                    id="trainer-experience"
                    name="experience"
                    type="number"
                    min="0"
                    max="60"
                    step="1"
                    placeholder="Enter experience"
                    value={formData.experience}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="trainer-salary">Monthly Salary (₹)</label>
                  <input
                    id="trainer-salary"
                    name="salary"
                    type="number"
                    min="0.01"
                    step="0.01"
                    placeholder="Enter monthly salary"
                    value={formData.salary}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="trainer-status">Employment Status</label>
                  <select
                    id="trainer-status"
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="premium-trainer-form-actions">
                <button type="submit" className="trainers-submit-button">
                  {editingId ? "Save Changes" : "Save Trainer"}
                  <span>→</span>
                </button>

                <button
                  type="button"
                  className="trainers-cancel-button"
                  onClick={handleCancel}
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Trainer directory */}
        <section className="premium-trainers-table-card">
          <div className="premium-trainers-table-heading">
            <div>
              <span className="dashboard-eyebrow">THE FITLIFE TEAM</span>
              <h2>Trainer Directory</h2>
              <p>
                Showing {filteredTrainers.length} of {trainers.length} trainers
              </p>
            </div>

            <div className="premium-trainer-search">
              <span>⌕</span>
              <input
                type="search"
                placeholder="Search name, email or specialization..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {loading ? (
            <div className="dashboard-loading">
              <div className="dashboard-loading-spinner"></div>
              <p>Loading trainer records...</p>
            </div>
          ) : (
            <div className="premium-trainers-table-wrapper">
              <table className="premium-trainers-table">
                <thead>
                  <tr>
                    <th>Trainer</th>
                    <th>Contact</th>
                    <th>Specialization</th>
                    <th>Experience</th>
                    <th>Monthly Salary</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredTrainers.map((trainer) => (
                    <tr key={trainer._id}>
                      <td>
                        <div className="premium-trainer-name">
                          <div className="premium-trainer-avatar">
                            {trainer.name.charAt(0).toUpperCase()}
                          </div>
                          <strong>{trainer.name}</strong>
                        </div>
                      </td>

                      <td>
                        <div className="premium-trainer-contact">
                          <span>{trainer.email}</span>
                          <small>{trainer.phone}</small>
                        </div>
                      </td>

                      <td>
                        <span className="premium-trainer-specialization">
                          {trainer.specialization}
                        </span>
                      </td>

                      <td>
                        <span className="premium-trainer-experience">
                          {trainer.experience} years
                        </span>
                      </td>

                      <td>
                        <strong className="premium-trainer-salary">
                          ₹{formatSalary(trainer.salary)}
                        </strong>
                      </td>

                      <td>
                        <span
                          className={`premium-trainer-status ${(trainer.status || "").toLowerCase()}`}
                        >
                          {trainer.status}
                        </span>
                      </td>

                      <td>
                        <div className="premium-trainer-actions">
                          <button
                            className="premium-trainer-edit"
                            onClick={() => handleEdit(trainer)}
                          >
                            Edit
                          </button>

                          <button
                            className="premium-trainer-delete"
                            onClick={() => handleDelete(trainer._id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {filteredTrainers.length === 0 && (
                    <tr>
                      <td colSpan="7" className="premium-trainers-empty">
                        <span>✦</span>
                        <strong>No trainers found</strong>
                        <p>Try another search or add a trainer to your team.</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}

export default Trainers;
