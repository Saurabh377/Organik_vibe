import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import '../styles/AdminCategories.css';

function AdminCategories() {
  const { token, user } = useAuth();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    image: '',
    icon: '',
    featured: false
  });

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/categories`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) setCategories(data.categories);
      else setError(data.message || 'Unable to load categories');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const generateSlug = (name) => {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => {
      const updated = {
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      };
      // Auto-generate slug if name changes
      if (name === 'name') {
        updated.slug = generateSlug(value);
      }
      return updated;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const method = editingId ? 'PUT' : 'POST';
      const url = editingId ? `${API_URL}/categories/${editingId}` : `${API_URL}/categories`;

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      const data = await res.json();
      if (data.success) {
        await fetchCategories();
        setShowForm(false);
        setEditingId(null);
        setFormData({
          name: '',
          slug: '',
          description: '',
          image: '',
          icon: '',
          featured: false
        });
      } else {
        alert(data.message || 'Failed to save category');
      }
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const handleEdit = (category) => {
    setFormData({
      name: category.name,
      slug: category.slug || '',
      description: category.description || '',
      image: category.image || '',
      icon: category.icon || '',
      featured: category.featured || false
    });
    setEditingId(category._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    try {
      const res = await fetch(`${API_URL}/categories/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        await fetchCategories();
      } else {
        alert(data.message || 'Failed to delete');
      }
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  if (user?.role !== 'admin') {
    return <div className="error-message">Admin access required</div>;
  }

  return (
    <div className="admin-categories-page">
      <div className="page-header">
        <h2>Category Management</h2>
        <button className="btn-primary" onClick={() => {
          setShowForm(!showForm);
          if (showForm) setEditingId(null);
        }}>
          {showForm ? 'Cancel' : '+ Add Category'}
        </button>
      </div>

      {error && <p className="error-message">{error}</p>}

      {showForm && (
        <div className="form-container">
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Category Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="E.g., Organic Vegetables"
                  required
                />
              </div>
              <div className="form-group">
                <label>Slug</label>
                <input
                  type="text"
                  name="slug"
                  value={formData.slug}
                  onChange={handleInputChange}
                  placeholder="Auto-generated from name"
                />
              </div>
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Category description"
                rows="3"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Image URL</label>
                <input
                  type="url"
                  name="image"
                  value={formData.image}
                  onChange={handleInputChange}
                  placeholder="https://example.com/image.jpg"
                />
              </div>
              <div className="form-group">
                <label>Icon/Emoji</label>
                <input
                  type="text"
                  name="icon"
                  value={formData.icon}
                  onChange={handleInputChange}
                  placeholder="🥬 or icon code"
                  maxLength="5"
                />
              </div>
            </div>

            <div className="form-group checkbox">
              <label>
                <input
                  type="checkbox"
                  name="featured"
                  checked={formData.featured}
                  onChange={handleInputChange}
                />
                Featured Category
              </label>
            </div>

            <button type="submit" className="btn-success">
              {editingId ? 'Update Category' : 'Create Category'}
            </button>
          </form>
        </div>
      )}

      {loading && <p>Loading categories...</p>}

      {!loading && categories.length === 0 && <p>No categories found</p>}

      {!loading && categories.length > 0 && (
        <div className="categories-grid">
          {categories.map(category => (
            <div key={category._id} className={`category-card ${category.featured ? 'featured' : ''}`}>
              <div className="category-header">
                {category.icon && <span className="category-icon">{category.icon}</span>}
                <h3>{category.name}</h3>
                {category.featured && <span className="featured-badge">Featured</span>}
              </div>
              
              {category.image && (
                <div className="category-image">
                  <img src={category.image} alt={category.name} />
                </div>
              )}

              <p className="category-slug">Slug: {category.slug}</p>
              
              {category.description && (
                <p className="category-description">{category.description}</p>
              )}

              <div className="category-actions">
                <button className="btn-edit" onClick={() => handleEdit(category)}>Edit</button>
                <button className="btn-delete" onClick={() => handleDelete(category._id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AdminCategories;
