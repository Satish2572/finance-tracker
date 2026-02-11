import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useLocation } from 'react-router-dom';
import { transactionAPI } from '../services/api';
import Navbar from '../components/Navbar';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import '../styles/Dashboard.scss';

const Dashboard = () => {
    const { user, logout } = useAuth();
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(true);

    const currentDate = new Date();
    const currentMonth = currentDate.getMonth() + 1; // JavaScript months are 0-indexed
    const currentYear = currentDate.getFullYear();

    useEffect(() => {
        fetchSummary();
    }, []);

    const fetchSummary = async () => {
        try {
            const response = await transactionAPI.getSummary(currentMonth, currentYear);
            setSummary(response.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching summary:', error);
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="loading">Loading dashboard...</div>;
    }

    // Prepare data for pie chart
    const chartData = summary?.spending_by_category?.map(item => ({
        name: item.category__name,
        value: parseFloat(item.total),
        color: item.category__color
    })) || [];

    const COLORS = chartData.map(item => item.color);

    return (
        <>
            <Navbar />
            <div className="dashboard">
                {/* Header */}
                <header className="dashboard-header">
                    <div>
                        <h1>Welcome back, {user?.username}!</h1>
                        <p className="subtitle">
                            {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                        </p>
                    </div>
                    <button onClick={logout} className="logout-btn">
                        Logout
                    </button>
                </header>

                {/* Summary Cards */}
                <div className="summary-cards">
                    <div className="card income-card">
                        <h3>Total Income</h3>
                        <p className="amount">₹{parseFloat(summary?.total_income || 0).toFixed(2)}</p>
                    </div>
                    <div className="card expense-card">
                        <h3>Total Expenses</h3>
                        <p className="amount">₹{parseFloat(summary?.total_expense || 0).toFixed(2)}</p>
                    </div>
                    <div className="card balance-card">
                        <h3>Balance</h3>
                        <p className="amount">₹{parseFloat(summary?.balance || 0).toFixed(2)}</p>
                    </div>
                </div>

                {/* Chart Section */}
                {chartData.length > 0 ? (
                    <div className="chart-section">
                        <h2>Spending by Category</h2>
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie
                                    data={chartData}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                    outerRadius={80}
                                    fill="#8884d8"
                                    dataKey="value"
                                >
                                    {chartData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip formatter={(value) => `$${value.toFixed(2)}`} />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                ) : (
                    <div className="no-data">
                        <p>No transactions this month. Start adding some!</p>
                    </div>
                )}

                {/* Quick Actions */}
                <div className="quick-actions">
                    <h2>Quick Actions</h2>
                    <div className="action-buttons">
                        
                        <Link to="/transactions">
                            <button className="action-btn">View All Transactions</button>
                        </Link>
                        <Link to="/categories">
                            <button className="action-btn">Manage Categories</button>
                        </Link>
                        <Link to="/budgets">
                            <button className="action-btn">Set Budgets</button>
                        </Link>
                    </div>
                    {/* <div className="navbar-links">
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
                    </div> */}
                </div>
            </div>
        </>
    );
};

export default Dashboard;