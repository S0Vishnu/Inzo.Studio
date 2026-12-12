import { NavLink } from "react-router-dom";
import { policyNav } from "../siteNav.js";

export default function PolicyNav() {
  return (
    <nav className="policy" aria-label="Policies">
      {policyNav.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) => (isActive ? "is-active" : undefined)}
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}