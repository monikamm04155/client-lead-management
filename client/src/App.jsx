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
    status: "New",
  });

  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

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

  const filteredLeads = leads.filter((lead) => {
    const matchesSearch =
      lead.name.toLowerCase().includes(search.toLowerCase()) ||
      lead.email.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      filterStatus === "All" ||
      lead.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  const fetchLeads = async () => {
    try {
      const response = await fetch(API);
      const data = await response.json();
      setLeads(data);
    } catch (error) {
      console.error("Error fetching leads:", error);
    }
  };

  useEffect(() => {
    if (isLoggedIn) {
      fetchLeads();
    }
  }, [isLoggedIn]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingId) {
        await fetch(`${API}/${editingId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        });

        setEditingId(null);
      } else {
        await fetch(API, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        });
      }

      setForm({
        name: "",
        email: "",
        phone: "",
        status: "New",
      });

      fetchLeads();
    } catch (error) {
      console.error("Error saving lead:", error);
    }
  };

  const editLead = (lead) => {
    setEditingId(lead._id);

    setForm({
      name: lead.name,
      email: lead.email,
      phone: lead.phone,
      status: lead.status,
    });
  };

  const deleteLead = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this lead?"
    );

    if (!confirmDelete) return;

    try {
      await fetch(`${API}/${id}`, {
        method: "DELETE",
      });

      fetchLeads();
    } catch (error) {
      console.error("Error deleting lead:", error);
    }
  };

  // Show Login page
  if (!isLoggedIn) {
    return (
      <Login
        onLogin={() => setIsLoggedIn(true)}
      />
    );
  }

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
          {editingId ? "Edit Lead" : "Add New Lead"}
        </h2>

        <form onSubmit={handleSubmit}>

          <input
            type="text"
            name="name"
            placeholder="Name"
            value={form.name}
            onChange={handleChange}
            required
          />

          <input
            type="email"
            name="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            required
          />

          <input
            type="text"
            name="phone"
            placeholder="Phone"
            value={form.phone}
            onChange={handleChange}
            required
          />

          <select
            name="status"
            value={form.status}
            onChange={handleChange}
          >
            <option value="New">New</option>
            <option value="Contacted">Contacted</option>
            <option value="Converted">Converted</option>
          </select>

          <button type="submit">
            {editingId ? "Update Lead" : "Add Lead"}
          </button>

        </form>

      </div>

      {/* Leads */}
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
            <option value="All">All Status</option>
            <option value="New">New</option>
            <option value="Contacted">Contacted</option>
            <option value="Converted">Converted</option>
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
                Email: {lead.email}
              </p>

              <p>
                Phone: {lead.phone}
              </p>

              <p>
                Status: {lead.status}
              </p>

              <button
                onClick={() => editLead(lead)}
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