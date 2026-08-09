import { useEffect, useState } from "react";
import "./App.css";
import Login from "./Login";

const API = "http://localhost:5000/api/leads";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [leads, setLeads] = useState([]);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    source: "",
    status: "New",
    notes: "",
    followUpDate: "",
  });

  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

  // Dashboard counts
  const totalLeads = leads.length;

  const newLeads = leads.filter(
    (lead) => lead.status === "New"
  ).length;

  const contactedLeads = leads.filter(
    (lead) => lead.status === "Contacted"
  ).length;

  const convertedLeads = leads.filter(
    (lead) => lead.status === "Converted"
  ).length;

  // Search and filter
  const filteredLeads = leads.filter((lead) => {
    const matchesSearch =
      (lead.name || "")
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      (lead.email || "")
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesStatus =
      filterStatus === "All" ||
      lead.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  // Fetch all leads
  const fetchLeads = async () => {
    try {
      const response = await fetch(API);
      const data = await response.json();

      setLeads(data);
    } catch (error) {
      console.error("Error fetching leads:", error);
    }
  };

  // Fetch leads after login
  useEffect(() => {
    if (isLoggedIn) {
      fetchLeads();
    }
  }, [isLoggedIn]);

  // Handle form changes
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // Add or update lead
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingId) {
        // UPDATE
        await fetch(`${API}/${editingId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        });

        setEditingId(null);
      } else {
        // ADD
        await fetch(API, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        });
      }

      // Reset form
      setForm({
        name: "",
        email: "",
        phone: "",
        source: "",
        status: "New",
        notes: "",
        followUpDate: "",
      });

      fetchLeads();
    } catch (error) {
      console.error("Error saving lead:", error);
    }
  };

  // Edit lead
  const editLead = (lead) => {
    setEditingId(lead._id);

    setForm({
      name: lead.name || "",
      email: lead.email || "",
      phone: lead.phone || "",
      source: lead.source || "",
      status: lead.status || "New",
      notes: lead.notes || "",
      followUpDate: lead.followUpDate
        ? lead.followUpDate.substring(0, 10)
        : "",
    });
  };

  // Delete lead
  const deleteLead = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this lead?"
    );

    if (!confirmDelete) {
      return;
    }

    try {
      await fetch(`${API}/${id}`, {
        method: "DELETE",
      });

      fetchLeads();
    } catch (error) {
      console.error("Error deleting lead:", error);
    }
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditingId(null);

    setForm({
      name: "",
      email: "",
      phone: "",
      source: "",
      status: "New",
      notes: "",
      followUpDate: "",
    });
  };

  // Login page
  if (!isLoggedIn) {
    return (
      <Login
        onLogin={() => setIsLoggedIn(true)}
      />
    );
  }

  // Main CRM
  return (
    <div className="app">

      {/* Header */}
      <div className="header">
        <div>
          <h1>Client Lead Management</h1>
          <p>Manage and track your client leads</p>
        </div>

        <button
          className="logout-btn"
          onClick={() => setIsLoggedIn(false)}
        >
          Logout
        </button>
      </div>

      {/* Dashboard */}
      <div className="dashboard">

        <div className="stat-card">
          <h3>Total Leads</h3>
          <p>{totalLeads}</p>
        </div>

        <div className="stat-card">
          <h3>New</h3>
          <p>{newLeads}</p>
        </div>

        <div className="stat-card">
          <h3>Contacted</h3>
          <p>{contactedLeads}</p>
        </div>

        <div className="stat-card">
          <h3>Converted</h3>
          <p>{convertedLeads}</p>
        </div>

      </div>

      {/* Add / Edit Lead */}
      <div className="form-card">

        <h2>
          {editingId
            ? "Edit Lead"
            : "Add New Lead"}
        </h2>

        <form onSubmit={handleSubmit}>

          {/* Name */}
          <input
            type="text"
            name="name"
            placeholder="Name"
            value={form.name}
            onChange={handleChange}
            required
          />

          {/* Email */}
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            required
          />

          {/* Phone */}
          <input
            type="text"
            name="phone"
            placeholder="Phone"
            value={form.phone}
            onChange={handleChange}
            required
          />

          {/* Source */}
          <select
            name="source"
            value={form.source}
            onChange={handleChange}
          >
            <option value="">
              Select Source
            </option>

            <option value="Website">
              Website
            </option>

            <option value="Google">
              Google
            </option>

            <option value="LinkedIn">
              LinkedIn
            </option>

            <option value="Instagram">
              Instagram
            </option>

            <option value="Referral">
              Referral
            </option>

            <option value="Other">
              Other
            </option>
          </select>

          {/* Status */}
          <select
            name="status"
            value={form.status}
            onChange={handleChange}
          >
            <option value="New">
              New
            </option>

            <option value="Contacted">
              Contacted
            </option>

            <option value="Converted">
              Converted
            </option>
          </select>

          {/* Notes */}
          <textarea
            name="notes"
            placeholder="Follow-up notes"
            value={form.notes}
            onChange={handleChange}
            rows="4"
          />

          {/* Follow-up Date */}
          <input
            type="date"
            name="followUpDate"
            value={form.followUpDate}
            onChange={handleChange}
          />

          {/* Submit */}
          <button type="submit">
            {editingId
              ? "Update Lead"
              : "Add Lead"}
          </button>

          {/* Cancel */}
          {editingId && (
            <button
              type="button"
              onClick={cancelEdit}
              style={{
                background: "#6b7280",
              }}
            >
              Cancel
            </button>
          )}

        </form>

      </div>

      {/* Leads Section */}
      <div className="leads">

        <h2>All Leads</h2>

        {/* Search and Filter */}
        <div className="filters">

          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
          />

          <select
            value={filterStatus}
            onChange={(e) =>
              setFilterStatus(e.target.value)
            }
          >
            <option value="All">
              All Status
            </option>

            <option value="New">
              New
            </option>

            <option value="Contacted">
              Contacted
            </option>

            <option value="Converted">
              Converted
            </option>
          </select>

        </div>

        {/* Lead List */}
        {filteredLeads.length === 0 ? (
          <p>No matching leads found.</p>
        ) : (
          filteredLeads.map((lead) => (

            <div
              className="lead-card"
              key={lead._id}
            >

              <h3>{lead.name}</h3>

              <p>
                <strong>Email:</strong>{" "}
                {lead.email}
              </p>

              <p>
                <strong>Phone:</strong>{" "}
                {lead.phone}
              </p>

              <p>
                <strong>Source:</strong>{" "}
                {lead.source || "Not specified"}
              </p>

              <p>
                <strong>Status:</strong>{" "}
                {lead.status}
              </p>

              <p>
                <strong>Notes:</strong>{" "}
                {lead.notes || "No notes"}
              </p>

              <p>
                <strong>Follow-up:</strong>{" "}
                {lead.followUpDate
                  ? new Date(
                      lead.followUpDate
                    ).toLocaleDateString()
                  : "Not set"}
              </p>

              <button
                onClick={() =>
                  editLead(lead)
                }
              >
                Edit
              </button>

              <button
                onClick={() =>
                  deleteLead(lead._id)
                }
                style={{
                  marginLeft: "10px",
                  background: "#dc2626",
                }}
              >
                Delete
              </button>

            </div>

          ))
        )}

      </div>

    </div>
  );
}

export default App;