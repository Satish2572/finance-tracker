import { useState, useEffect } from 'react';
import { budgetAPI, categoryAPI } from '../services/api';
import Navbar from '../components/Navbar';
import '../styles/Budgets.scss';

const Budgets = () => {
    const [budgets, setBudgets] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingBudget, setEditingBudget] = useState(null);

    const currentDate = new Date();
    const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth() + 1);
    const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());

    const [formData, setFormData] = useState({
        category: '',
        amount: '',
        month: currentDate.getMonth() + 1,
        year: currentDate.getFullYear(),
    });

    useEffect(() => {
        fetchBudgets();
        fetchCategories();
    }, []);

    const fetchBudgets = async () => {
        try {
            const response = await budgetAPI.getAll();
            setBudgets(response.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching budgets:', error);
            setLoading(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const response = await categoryAPI.getAll();
            const expenseCategories = response.data.filter(cat => cat.type === 'expense');
            setCategories(expenseCategories);
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
    };

    const filteredBudgets = budgets.filter(
        budget => budget.month === selectedMonth && budget.year === selectedYear
    );

    const handleInputChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleMonthChange = (e) => {
        setSelectedMonth(parseInt(e.target.value));
    };

    const handleYearChange = (e) => {
        setSelectedYear(parseInt(e.target.value));
    };

    const handleAddNew = () => {
        setEditingBudget(null);
        setFormData({
            category: '',
            amount: '',
            month: selectedMonth,
            year: selectedYear,
        });
        setShowModal(true);
    };

    const handleEdit = (budget) => {
        setEditingBudget(budget);
        setFormData({
            category: budget.category,
            amount: budget.amount,
            month: budget.month,
            year: budget.year,
        });
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setEditingBudget(null);
        setFormData({
            category: '',
            amount: '',
            month: selectedMonth,
            year: selectedYear,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const budgetData = {
                ...formData,
                category: parseInt(formData.category),
                amount: parseFloat(formData.amount),
                month: parseInt(formData.month),
                year: parseInt(formData.year),
            };

            if (editingBudget) {
                await budgetAPI.update(editingBudget.id, budgetData);
            } else {
                await budgetAPI.create(budgetData);
            }

            fetchBudgets();
            handleCloseModal();
        } catch (error) {
            console.error('Error saving budget:', error);
            alert('Failed to save budget. Make sure you don\'t already have a budget for this category and month.');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this budget?')) {
            try {
                await budgetAPI.delete(id);
                fetchBudgets();
            } catch (error) {
                console.error('Error deleting budget:', error);
                alert('Failed to delete budget');
            }
        }
    };

    const getProgressPercentage = (spent, budget) => {
        const percentage = (spent / budget) * 100;
        return Math.min(percentage, 100);
    };

    const getProgressColor = (spent, budget) => {
        const percentage = (spent / budget) * 100;
        if (percentage >= 100) return '#e74c3c';
        if (percentage >= 80) return '#f39c12';
        return '#2ecc71';
    };

    const months = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];

    const years = [2023, 2024, 2025, 2026];

    if (loading) {
        return <div className="loading">Loading budgets...</div>;
    }

    return (
        <>
            <Navbar />
            <div className="budgets-page">
                <div className="budgets-header">
                    <h1>Budgets</h1>
                    <div className="header-controls">
                        <div className="month-year-selector">
                            <select value={selectedMonth} onChange={handleMonthChange}>
                                {months.map((month, index) => (
                                    <option key={index} value={index + 1}>
                                        {month}
                                    </option>
                                ))}
                            </select>
                            <select value={selectedYear} onChange={handleYearChange}>
                                {years.map(year => (
                                    <option key={year} value={year}>
                                        {year}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <button onClick={handleAddNew} className="add-btn">
                            Add Budget
                        </button>
                    </div>
                </div>

                <div className="budgets-list">
                    {filteredBudgets.length === 0 ? (
                        <div className="no-budgets">
                            <p>No budgets set for {months[selectedMonth - 1]} {selectedYear}</p>
                            <p>Click "Add Budget" to create one!</p>
                        </div>
                    ) : (
                        filteredBudgets.map((budget) => {
                            const spent = parseFloat(budget.spent || 0);
                            const budgetAmount = parseFloat(budget.amount);
                            const remaining = budgetAmount - spent;
                            const percentage = getProgressPercentage(spent, budgetAmount);
                            const progressColor = getProgressColor(spent, budgetAmount);

                            return (
                                <div key={budget.id} className="budget-card">
                                    <div className="budget-header">
                                        <h3>{budget.category_name}</h3>
                                        <div className="budget-actions">
                                            <button onClick={() => handleEdit(budget)} className="edit-btn">
                                                Edit
                                            </button>
                                            <button onClick={() => handleDelete(budget.id)} className="delete-btn">
                                                Delete
                                            </button>
                                        </div>
                                    </div>

                                    <div className="budget-amounts">
                                        <div className="amount-item">
                                            <span className="label">Budget:</span>
                                            <span className="value">${budgetAmount.toFixed(2)}</span>
                                        </div>
                                        <div className="amount-item">
                                            <span className="label">Spent:</span>
                                            <span className="value spent">${spent.toFixed(2)}</span>
                                        </div>
                                        <div className="amount-item">
                                            <span className="label">Remaining:</span>
                                            <span className={`value ${remaining < 0 ? 'over-budget' : 'remaining'}`}>
                                                ${Math.abs(remaining).toFixed(2)} {remaining < 0 ? 'over' : ''}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="progress-bar">
                                        <div
                                            className="progress-fill"
                                            style={{
                                                width: `${percentage}%`,
                                                backgroundColor: progressColor
                                            }}
                                        ></div>
                                    </div>
                                    <p className="progress-text">
                                        {percentage.toFixed(0)}% of budget used
                                    </p>
                                </div>
                            );
                        })
                    )}
                </div>

                {showModal && (
                    <div className="modal-overlay" onClick={handleCloseModal}>
                        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                            <div className="modal-header">
                                <h2>{editingBudget ? 'Edit Budget' : 'Add Budget'}</h2>
                                <button onClick={handleCloseModal} className="close-btn">×</button>
                            </div>

                            <form onSubmit={handleSubmit}>
                                <div className="form-group">
                                    <label>Category *</label>
                                    <select
                                        name="category"
                                        value={formData.category}
                                        onChange={handleInputChange}
                                        required
                                    >
                                        <option value="">Select category</option>
                                        {categories.map(category => (
                                            <option key={category.id} value={category.id}>
                                                {category.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>Budget Amount *</label>
                                    <input
                                        type="number"
                                        name="amount"
                                        value={formData.amount}
                                        onChange={handleInputChange}
                                        step="0.01"
                                        min="0"
                                        placeholder="0.00"
                                        required
                                    />
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Month *</label>
                                        <select
                                            name="month"
                                            value={formData.month}
                                            onChange={handleInputChange}
                                            required
                                        >
                                            {months.map((month, index) => (
                                                <option key={index} value={index + 1}>
                                                    {month}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="form-group">
                                        <label>Year *</label>
                                        <select
                                            name="year"
                                            value={formData.year}
                                            onChange={handleInputChange}
                                            required
                                        >
                                            {years.map(year => (
                                                <option key={year} value={year}>
                                                    {year}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="modal-actions">
                                    <button type="button" onClick={handleCloseModal} className="cancel-btn">
                                        Cancel
                                    </button>
                                    <button type="submit" className="submit-btn">
                                        {editingBudget ? 'Update' : 'Add'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
};

export default Budgets;