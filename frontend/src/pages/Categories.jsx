import { useState, useEffect } from 'react';
import { categoryAPI } from '../services/api';
import Navbar from '../components/Navbar';
import '../styles/Categories.scss';

const Categories = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);

    const [formData, setFormData] = useState({
        name: '',
        type: 'expense',
        color: '#3B82F6',
    });

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            const response = await categoryAPI.getAll();
            setCategories(response.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching categories:', error);
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleAddNew = () => {
        setEditingCategory(null);
        setFormData({
            name: '',
            type: 'expense',
            color: '#3B82F6',
        });
        setShowModal(true);
    };

    const handleEdit = (category) => {
        setEditingCategory(category);
        setFormData({
            name: category.name,
            type: category.type,
            color: category.color,
        });
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setEditingCategory(null);
        setFormData({
            name: '',
            type: 'expense',
            color: '#3B82F6',
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            if (editingCategory) {
                await categoryAPI.update(editingCategory.id, formData);
            } else {
                await categoryAPI.create(formData);
            }

            fetchCategories();
            handleCloseModal();
        } catch (error) {
            console.error('Error saving category:', error);
            alert('Failed to save category');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure? This will affect all transactions using this category.')) {
            try {
                await categoryAPI.delete(id);
                fetchCategories();
            } catch (error) {
                console.error('Error deleting category:', error);
                alert('Failed to delete category');
            }
        }
    };

    if (loading) {
        return <div className="loading">Loading categories...</div>;
    }

    // Separate categories by type
    const expenseCategories = categories.filter(cat => cat.type === 'expense');
    const incomeCategories = categories.filter(cat => cat.type === 'income');

    return (
        <>
            <Navbar />
            <div className="categories-page">
                <div className="categories-header">
                    <h1>Categories</h1>
                    <button onClick={handleAddNew} className="add-btn">
                        Add Category
                    </button>
                </div>

                <div className="categories-sections">
                    {/* Expense Categories */}
                    <div className="category-section">
                        <h2>Expense Categories</h2>
                        <div className="categories-grid">
                            {expenseCategories.length === 0 ? (
                                <p className="no-data">No expense categories yet</p>
                            ) : (
                                expenseCategories.map((category) => (
                                    <div key={category.id} className="category-card">
                                        <div className="category-header">
                                            <div className="category-color" style={{ backgroundColor: category.color }}></div>
                                            <h3>{category.name}</h3>
                                        </div>
                                        <div className="category-actions">
                                            <button onClick={() => handleEdit(category)} className="edit-btn">
                                                Edit
                                            </button>
                                            <button onClick={() => handleDelete(category.id)} className="delete-btn">
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Income Categories */}
                    <div className="category-section">
                        <h2>Income Categories</h2>
                        <div className="categories-grid">
                            {incomeCategories.length === 0 ? (
                                <p className="no-data">No income categories yet</p>
                            ) : (
                                incomeCategories.map((category) => (
                                    <div key={category.id} className="category-card">
                                        <div className="category-header">
                                            <div className="category-color" style={{ backgroundColor: category.color }}></div>
                                            <h3>{category.name}</h3>
                                        </div>
                                        <div className="category-actions">
                                            <button onClick={() => handleEdit(category)} className="edit-btn">
                                                Edit
                                            </button>
                                            <button onClick={() => handleDelete(category.id)} className="delete-btn">
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                {showModal && (
                    <div className="modal-overlay" onClick={handleCloseModal}>
                        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                            <div className="modal-header">
                                <h2>{editingCategory ? 'Edit Category' : 'Add Category'}</h2>
                                <button onClick={handleCloseModal} className="close-btn">×</button>
                            </div>

                            <form onSubmit={handleSubmit}>
                                <div className="form-group">
                                    <label>Category Name *</label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        placeholder="e.g., Food, Salary, Bills"
                                        required
                                    />
                                </div>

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
                                    <label>Color *</label>
                                    <div className="color-input-wrapper">
                                        <input
                                            type="color"
                                            name="color"
                                            value={formData.color}
                                            onChange={handleInputChange}
                                            required
                                        />
                                        <span className="color-value">{formData.color}</span>
                                    </div>
                                    <small>This color will be used in charts and displays</small>
                                </div>

                                <div className="modal-actions">
                                    <button type="button" onClick={handleCloseModal} className="cancel-btn">
                                        Cancel
                                    </button>
                                    <button type="submit" className="submit-btn">
                                        {editingCategory ? 'Update' : 'Add'}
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

export default Categories;