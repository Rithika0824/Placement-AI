
import { useState, useEffect } from "react"
import Navbar from "./components/Navbar"
import Login from "./Login"
import Signup from "./Signup"
import "./App.css"

const API_URL = "http://localhost:5000/api/applications"

const STATUSES = [
  "Applied",
  "Assessment",
  "Interview",
  "Selected",
  "Rejected"
]

function App() {
  const [company, setCompany] = useState("")
  const [role, setRole] = useState("")
  const [status, setStatus] = useState("Applied")
  const [applications, setApplications] = useState([])
  const [search, setSearch] = useState("")
  const [filterStatus, setFilterStatus] = useState("All")
  const [editStatus, setEditStatus] = useState({})
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [busyId, setBusyId] = useState(null)
  const [session, setSession] = useState(null)
  const [showSignup, setShowSignup] = useState(false)

  // Load applications for the logged-in user.
  // All hooks must remain above the conditional return.
  useEffect(() => {
    let cancelled = false

    async function loadApplications() {
      if (!session?.token) {
        setApplications([])
        setLoading(false)
        return
      }

      setLoading(true)
      setError("")

      try {
        const response = await fetch(API_URL, {
          headers: {
            Authorization: `Bearer ${session.token}`
          }
        })

        const data = await response.json()

        if (!response.ok) {
          throw new Error(
            data.message || "Could not load applications."
          )
        }

        if (!cancelled) {
          setApplications(data)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Could not load applications.")
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadApplications()

    return () => {
      cancelled = true
    }
  }, [session?.token])

  // Add a new application.
  async function handleSubmit(event) {
    event.preventDefault()

    if (!company.trim() || !role.trim()) {
      setError("Please enter the company and job role.")
      return
    }

    if (!session?.token) {
      setError("Please log in again.")
      return
    }

    setError("")
    setSubmitting(true)

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.token}`
        },
        body: JSON.stringify({
          company: company.trim(),
          role: role.trim(),
          status
        })
      })

      const savedApplication = await response.json()

      if (!response.ok) {
        throw new Error(
          savedApplication.message || "Could not add application."
        )
      }

      setApplications(previous => [...previous, savedApplication])
      setCompany("")
      setRole("")
      setStatus("Applied")
    } catch (err) {
      setError(err.message || "Something went wrong.")
    } finally {
      setSubmitting(false)
    }
  }

  // Update an application's status.
  async function handleUpdate(app) {
    const newStatus = editStatus[app._id] ?? app.status

    if (newStatus === app.status) return

    if (!session?.token) {
      setError("Please log in again.")
      return
    }

    setError("")
    setBusyId(app._id)

    try {
      const response = await fetch(`${API_URL}/${app._id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.token}`
        },
        body: JSON.stringify({
          status: newStatus
        })
      })

      const updatedApplication = await response.json()

      if (!response.ok) {
        throw new Error(
          updatedApplication.message || "Could not update status."
        )
      }

      setApplications(previous =>
        previous.map(item =>
          item._id === app._id ? updatedApplication : item
        )
      )

      setEditStatus(previous => {
        const next = { ...previous }
        delete next[app._id]
        return next
      })
    } catch (err) {
      setError(err.message || "Could not update application.")
    } finally {
      setBusyId(null)
    }
  }

  // Delete an application.
  async function handleDelete(app) {
    const confirmed = window.confirm(
      `Delete the ${app.company} application for ${app.role}?`
    )

    if (!confirmed) return

    if (!session?.token) {
      setError("Please log in again.")
      return
    }

    setError("")
    setBusyId(app._id)

    try {
      const response = await fetch(`${API_URL}/${app._id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${session.token}`
        }
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(
          result.message || "Could not delete application."
        )
      }

      setApplications(previous =>
        previous.filter(item => item._id !== app._id)
      )

      setEditStatus(previous => {
        const next = { ...previous }
        delete next[app._id]
        return next
      })
    } catch (err) {
      setError(err.message || "Could not delete application.")
    } finally {
      setBusyId(null)
    }
  }

  // Search by company or role and filter by status.
  const filteredApplications = applications.filter(app => {
    const query = search.trim().toLowerCase()

    const matchesSearch =
      app.company.toLowerCase().includes(query) ||
      app.role.toLowerCase().includes(query)

    const matchesStatus =
      filterStatus === "All" || app.status === filterStatus

    return matchesSearch && matchesStatus
  })

  // Statistics represent all applications.
  const total = applications.length

  const interviews = applications.filter(
    app => app.status === "Interview"
  ).length

  const selected = applications.filter(
    app => app.status === "Selected"
  ).length

  // Log out and clear this session's dashboard data.
  function handleLogout() {
    setSession(null)
    setApplications([])
    setCompany("")
    setRole("")
    setStatus("Applied")
    setSearch("")
    setFilterStatus("All")
    setEditStatus({})
    setError("")
    setShowSignup(false)
  }

  // Keep this conditional AFTER every hook and helper declaration.
  if (!session) {
  if (showSignup) {
    return (
      <Signup
        onSignup={() => {
          setShowSignup(false)
          setError("")
        }}
        onShowLogin={() => {
          setShowSignup(false)
          setError("")
        }}
      />
    )
  }

  return (
    <Login
      onLogin={data => {
        setSession(data)
        setError("")
      }}
      onShowSignup={() => {
        setShowSignup(true)
        setError("")
      }}
    />
  )
}
  return (
    <div className="app">
      <Navbar userName={session.name || session.user?.name || "User"} />

      <main className="dashboard">
        <header className="page-heading">
          <div>
            <p className="eyebrow">YOUR CAREER WORKSPACE</p>
            <h1>Placement Dashboard</h1>
            <p>Track your applications and stay organized.</p>
          </div>

          <button className="logout-button" onClick={handleLogout}>
  Log out
</button>
        </header>

        {error && (
          <p className="error-message" role="alert">
            {error}
          </p>
        )}

        <section className="stats-grid">
          <article className="stat-card">
            <p>Total applications</p>
            <h2>{total}</h2>
          </article>

          <article className="stat-card">
            <p>Interviews</p>
            <h2>{interviews}</h2>
          </article>

          <article className="stat-card">
            <p>Offers received</p>
            <h2>{selected}</h2>
          </article>
        </section>

        <section className="content-grid">
          {/* Add application form */}
          <article className="panel">
            <h2>Add application</h2>

            <form onSubmit={handleSubmit} className="application-form">
              <label htmlFor="company">Company name</label>
              <input
                id="company"
                value={company}
                onChange={event => setCompany(event.target.value)}
                placeholder="e.g. Tata Elxsi"
                required
              />

              <label htmlFor="role">Job role</label>
              <input
                id="role"
                value={role}
                onChange={event => setRole(event.target.value)}
                placeholder="e.g. Graduate Engineer Trainee"
                required
              />

              <label htmlFor="status">Application status</label>
              <select
                id="status"
                value={status}
                onChange={event => setStatus(event.target.value)}
              >
                {STATUSES.map(item => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>

              <button type="submit" disabled={submitting}>
                {submitting ? "Adding..." : "+ Add application"}
              </button>
            </form>
          </article>

          {/* Application list */}
          <article className="panel">
            <h2>My applications</h2>

            <div className="application-filters">
              <input
                type="search"
                aria-label="Search applications"
                placeholder="Search company or role..."
                value={search}
                onChange={event => setSearch(event.target.value)}
              />

              <select
                aria-label="Filter by application status"
                value={filterStatus}
                onChange={event => setFilterStatus(event.target.value)}
              >
                <option value="All">All statuses</option>
                {STATUSES.map(item => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            {loading ? (
              <p>Loading applications...</p>
            ) : applications.length === 0 ? (
              <p className="empty-state">
                No applications yet. Add your first company to get started.
              </p>
            ) : filteredApplications.length === 0 ? (
              <p className="empty-state">
                No matching applications. Try another search or status.
              </p>
            ) : (
              <div className="application-list">
                {filteredApplications.map(app => (
                  <div className="application-item" key={app._id}>
                    <div className="application-details">
                      <h3>{app.company}</h3>
                      <p>{app.role}</p>
                      <p>
                        Current status: <strong>{app.status}</strong>
                      </p>
                    </div>

                    <div className="application-actions">
                      <label htmlFor={`edit-${app._id}`}>
                        Change status
                      </label>

                      <select
                        id={`edit-${app._id}`}
                        value={editStatus[app._id] ?? app.status}
                        disabled={busyId === app._id}
                        onChange={event =>
                          setEditStatus(previous => ({
                            ...previous,
                            [app._id]: event.target.value
                          }))
                        }
                      >
                        {STATUSES.map(item => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        disabled={
                          busyId === app._id ||
                          (editStatus[app._id] ?? app.status) === app.status
                        }
                        onClick={() => handleUpdate(app)}
                      >
                        {busyId === app._id
                          ? "Please wait..."
                          : "Save status"}
                      </button>

                      <button
                        type="button"
                        className="delete-button"
                        disabled={busyId === app._id}
                        onClick={() => handleDelete(app)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </article>
        </section>
      </main>
    </div>
  )
}

export default App
