import { Link } from "react-router-dom";
import { UserIcon } from "@phosphor-icons/react";
import './Nav.css'
 
import logo from '../assets/logo-breizh-lanta.svg'
 
function Nav() {
  return (
    <nav id="nav-lanta" className="navbar sticky-top">
      <div className="container">
        <Link to="/">
          <img src={logo} width="96" height="96" alt="Breizh Lanta - accueil"/>
        </Link>
        <section className="parallelogram-container ms-auto me-4">
          <div className="parallelogram red"></div>
          <div className="parallelogram pink"></div>
          <div className="parallelogram yellow"></div>
          <div className="parallelogram green"></div>
          <div className="parallelogram purple"></div>
          <div className="parallelogram blue"></div>
        </section>
        {/* Connecté → /admin ; sinon /admin redirige vers /admin/login */}
        <Link to="/admin" aria-label="Espace admin" className="d-flex" style={{ color: 'inherit' }}>
          <UserIcon id="user-icon" size={44} weight="fill" />
        </Link>
      </div>
    </nav>
  )
}
 
export default Nav
 