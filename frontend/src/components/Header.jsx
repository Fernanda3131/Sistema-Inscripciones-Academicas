
import { Bell, Search, Menu } from "lucide-react";

function Header() {
  return (
    <header className="header">
      <div className="header-left">
        <button className="mobile-menu" aria-label="Abrir menú">
          <Menu size={22} />
        </button>

        <div>
          <h2>Panel de estudiante</h2>
          <p>Gestiona tu experiencia académica</p>
        </div>
      </div>

      <div className="header-right">
        <div className="search-box">
          <Search size={18} />
          <input
            type="search"
            placeholder="Buscar..."
            aria-label="Buscar"
          />
        </div>

        <button
          className="notification-button"
          type="button"
          aria-label="Notificaciones"
        >
          <Bell size={20} />
          <span className="notification-dot"></span>
        </button>

        <div className="header-user">
          <div className="user-avatar">ES</div>

          <div className="user-info">
            <strong>Estudiante</strong>
            <span>Cuenta académica</span>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
