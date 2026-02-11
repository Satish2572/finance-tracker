import { useState, useEffect } from 'react';
import { transactionAPI, categoryAPI } from '../services/api';
import Navbar from '../components/Navbar';
import '../styles/Transactions.scss';

const Transactions = () => {
    const [transactions, setTransactions] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingTransaction, setEditingTransaction] = useState(null);

    const [formData, setFormData] = useState({
        type: 'expense',
        amount: '',
        category: '',
        description: '',
        date: new Date().toISOString().split('T')[0],
    });

    useEffect(() => {
        fetchTransactions();
        fetchCategories();
    }, []);

    const fetchTransactions = async () => {
        try {
            const response = await transactionAPI.getAll();
            setTransactions(response.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching transactions:', error);
            setLoading(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const response = await categoryAPI.getAll();
            setCategories(response.data);
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
    };

    const handleInputChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleAddNew = () => {
        setEditingTransaction(null);
        setFormData({
            type: 'expense',
            amount: '',
            category: '',
            description: '',
            date: new Date().toISOString().split('T')[0],
        });
        setShowModal(true);
    };

    const handleEdit = (transaction) => {
        setEditingTransaction(transaction);
        setFormData({
            type: transaction.type,
            amount: transaction.amount,
            category: transaction.category,
            description: transaction.description,
            date: transaction.date,
        });
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setEditingTransaction(null);
        setFormData({
            type: 'expense',
            amount: '',
            category: '',
            description: '',
            date: new Date().toISOString().split('T')[0],
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            if (editingTransaction) {
                await transactionAPI.update(editingTransaction.id, formData);
            } else {
                await transactionAPI.create(formData);
            }

            fetchTransactions();
            handleCloseModal();
        } catch (error) {
            console.error('Error saving transaction:', error);
            alert('Failed to save transaction');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this transaction?')) {
            try {
                await transactionAPI.delete(id);
                fetchTransactions();
            } catch (error) {
                console.error('Error deleting transaction:', error);
                alert('Failed to delete transaction');
            }
        }
    };

    if (loading) {
        return <div className="loading">Loading transactions...</div>;
    }

    return (
        <>
            <Navbar />
            <div className="transactions-page">
                <div className="transactions-header">
                    <h1>Transactions</h1>
                    <button onClick={handleAddNew} className="add-btn">
                        Add Transaction
                    </button>
                </div>

                <div className="transactions-list">
                    {transactions.length === 0 ? (
                        <div className="no-transactions">
                            <p>No transactions yet. Click "Add Transaction" to get started!</p>
                        </div>
                    ) : (
                        transactions.map((transaction) => (
                            <div key={transaction.id} className="transaction-item">
                                <div className="transaction-info">
                                    <div className="transaction-main">
                                        <span className={`type-badge ${transaction.type}`}>
                                            {transaction.type}
                                        </span>
                                        <span className="category">{transaction.category_name || 'Uncategorized'}</span>
                                    </div>
                                    <p className="description">{transaction.description || 'No description'}</p>
                                    <span className="date">{transaction.date}</span>
                                </div>

                                <div className="transaction-actions">
                                    <span className={`amount ${transaction.type}`}>
                                        {transaction.type === 'expense' ? '-' : '+'}₹{parseFloat(transaction.amount).toFixed(2)}
                                    </span>
                                    <div className="action-buttons">
                                        <button onClick={() => handleEdit(transaction)} className="edit-btn">
                                            Edit
                                        </button>
                                        <button onClick={() => handleDelete(transaction.id)} className="delete-btn">
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {showModal && (
                    <div className="modal-overlay" onClick={handleCloseModal}>
                        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                            <div className="modal-header">
                                <h2>{editingTransaction ? 'Edit Transaction' : 'Add Transaction'}</h2>
                                <button onClick={handleCloseModal} className="close-btn">×</button>
                            </div>

                            <form onSubmit={handleSubmit}>
                                <div className="form-group">
                                    <label>Type *</label>
                                    <select
                                        name="type"
                                        value={formData.type}
                                        onChange={handleInputChange}
                                        required
                                    >
                                        <option value="expense">Expense</option>
                                        <option value="income">Income</option>
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>Amount *</label>
                                    <input
                                        type="number"
                                        name="amount"
                                        value={formData.amount}
                                        onChange={handleInputChange}
                                        step="0.01"
                                        min="0"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Category *</label>
                                    <select
                                        name="category"
                                        value={formData.category}
                                        onChange={handleInputChange}
                                        required
                                    >
                                        <option value="">Select category</option>
                                        {categories
                                            .filter(cat => cat.type === formData.type)
                                            .map(category => (
                                                <option key={category.id} value={category.id}>
                                                    {category.name}
                                                </option>
                                            ))}
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>Date *</label>
                                    <input
                                        type="date"
                                        name="date"
                                        value={formData.date}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Description</label>
                                    <textarea
                                        name="description"
                                        value={formData.description}
                                        onChange={handleInputChange}
                                        rows="3"
                                        placeholder="Optional notes about this transaction"
                                    />
                                </div>

                                <div className="modal-actions">
                                    <button type="button" onClick={handleCloseModal} className="cancel-btn">
                                        Cancel
                                    </button>
                                    <button type="submit" className="submit-btn">
                                        {editingTransaction ? 'Update' : 'Add'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
export default Transactions;