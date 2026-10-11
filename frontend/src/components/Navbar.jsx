
function Navbar({ userName }) {
  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <h2 className="brand">PlacementAI</h2>
        <p className="welcome">Welcome, {userName}</p>
      </div>
    </nav>
  )
}

export default Navbar
