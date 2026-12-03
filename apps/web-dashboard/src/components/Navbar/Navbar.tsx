
import './Navbar.css'

type NavbarProps = {
  userName: string
  role: string
  onToggleSidebar: () => void
  isSidebarVisible: boolean
}

function Navbar({
  userName,
  role,
  onToggleSidebar,
  isSidebarVisible,
}: NavbarProps) {
  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="sidebar-toggle"
          onClick={onToggleSidebar}
          aria-label={isSidebarVisible ? 'Hide sidebar' : 'Show sidebar'}
          title={isSidebarVisible ? 'Hide sidebar' : 'Show sidebar'}
        >
          {isSidebarVisible ? '☰' : '☷'}
        </button>

        <div className="navbar-search">
          <input
            type="text"
            placeholder="Search..."
          />
        </div>
      </div>

      <div className="navbar-user">
        <button type="button" aria-label="Notifications">
          <span>♧</span>
        </button>

        <div>
          <p>{userName}</p>
          <span>{role}</span>
        </div>
      </div>
    </header>
  )
}

export default Navbar
