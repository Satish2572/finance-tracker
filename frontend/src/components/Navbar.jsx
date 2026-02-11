import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/Navbar.scss';

const Navbar = () => {
    const { user, logout } = useAuth();
    const location = useLocation();

    const isActive = (path) => {
        return location.pathname === path ? 'active' : '';
    };

    return (
        <nav className="navbar">
            <div className="navbar-container">
                <div className="navbar-brand">
                    <h2>Finance Tracker</h2>
                </div>

                <div className="navbar-links">
                    <Link to="/dashboard" className={`nav-link ${isActive('/dashboard')}`}>
                        Dashboard
                    </Link>
                    <Link to="/transactions" className={`nav-link ${isActive('/transactions')}`}>
                        Transactions
                    </Link>
                    <Link to="/categories" className={`nav-link ${isActive('/categories')}`}>
                        Categories
                    </Link>
                    <Link to="/budgets" className={`nav-link ${isActive('/budgets')}`}>
                        Budgets
                    </Link>
                </div>

                <div className="navbar-user">
                    <span className="username">Hi, {user?.username}</span>
                    <button onClick={logout} className="logout-btn">
                        Logout
                    </button>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;