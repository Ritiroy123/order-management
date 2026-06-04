import React, { useState, useEffect } from 'react';
import { ordersAPI, customersAPI, productsAPI, getErrorMessage } from '../api';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [showDetail, setShowDetail] = useState(null);
  const [form, setForm] = useState({ customer_id: '', items: [{ product_id: '', quantity: 1 }] });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => { loadAll(); }, []);

  async function loadAll() {
    const [oRes, cRes, pRes] = await Promise.all([
      ordersAPI.getAll(),
      customersAPI.getAll(),
      productsAPI.getAll(),
    ]);
    setOrders(oRes.data);
    setCustomers(cRes.data);
    setProducts(pRes.data);
  }

  function openCreate() {
    setForm({ customer_id: '', items: [{ product_id: '', quantity: 1 }] });
    setError('');
    setShowCreate(true);
  }

  function addItem() {
    setForm(f => ({ ...f, items: [...f.items, { product_id: '', quantity: 1 }] }));
  }

  function removeItem(i) {
    setForm(f => ({ ...f, items: f.items.filter((_, idx) => idx !== i) }));
  }

  function updateItem(i, field, value) {
    setForm(f => {
      const items = [...f.items];
      items[i] = { ...items[i], [field]: value };
      return { ...f, items };
    });
  }

  // Calculate estimated total from selected products
  function estimatedTotal() {
    return form.items.reduce((sum, item) => {
      const product = products.find(p => String(p.id) === String(item.product_id));
      if (!product || !item.quantity) return sum;
      return sum + product.price * parseInt(item.quantity || 0);
    }, 0);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      await ordersAPI.create({
        customer_id: parseInt(form.customer_id),
        items: form.items.map(item => ({
          product_id: parseInt(item.product_id),
          quantity: parseInt(item.quantity),
        })),
      });
      setSuccess('Order created successfully');
      setShowCreate(false);
      loadAll();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function handleCancel(id) {
    if (!window.confirm('Cancel this order? Stock will be restored.')) return;
    try {
      await ordersAPI.delete(id);
      setSuccess('Order cancelled, stock restored');
      loadAll();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Orders</h1>
        <button className="btn btn-primary" onClick={openCreate}>+ New Order</button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="card">
        <div className="table-container">
          <table>
            <thead>
              <tr><th>Order #</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th>Date</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {orders.map(o => (
                <tr key={o.id}>
                  <td><strong>#{o.id}</strong></td>
                  <td>{o.customer.name}</td>
                  <td>{o.items.length} item{o.items.length !== 1 ? 's' : ''}</td>
                  <td><strong>₹{o.total_amount.toFixed(2)}</strong></td>
                  <td><span className="badge badge-pending">{o.status}</span></td>
                  <td>{new Date(o.created_at).toLocaleDateString('en-IN')}</td>
                  <td>
                    <div className="actions-cell">
                      <button className="btn btn-sm btn-secondary" onClick={() => setShowDetail(o)}>View</button>
                      <button className="btn btn-sm btn-danger" onClick={() => handleCancel(o.id)}>Cancel</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {orders.length === 0 && <div className="empty-state">No orders yet. Create one above.</div>}
        </div>
      </div>

      {/* ── Create Order Modal ── */}
      {showCreate && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowCreate(false)}>
          <div className="modal modal-wide">
            <h2 className="modal-title">Create New Order</h2>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handleSubmit}>

              <div className="form-group">
                <label className="form-label">Customer</label>
                <select
                  className="form-select"
                  value={form.customer_id}
                  onChange={e => setForm({ ...form, customer_id: e.target.value })}
                  required
                >
                  <option value="">Select a customer...</option>
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>{c.name} — {c.email}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <div className="items-header">
                  <label className="form-label" style={{ marginBottom: 0 }}>Products</label>
                  <button type="button" className="btn btn-sm btn-secondary" onClick={addItem}>+ Add Item</button>
                </div>
                {form.items.map((item, i) => {
                  const selected = products.find(p => String(p.id) === String(item.product_id));
                  return (
                    <div key={i} className="item-row">
                      <select
                        className="form-select"
                        value={item.product_id}
                        onChange={e => updateItem(i, 'product_id', e.target.value)}
                        required
                      >
                        <option value="">Select product...</option>
                        {products.map(p => (
                          <option key={p.id} value={p.id}>
                            {p.name} (Stock: {p.quantity}) — ₹{p.price.toFixed(2)}
                          </option>
                        ))}
                      </select>
                      <input
                        className="form-input qty-input"
                        type="number"
                        min="1"
                        max={selected ? selected.quantity : undefined}
                        value={item.quantity}
                        onChange={e => updateItem(i, 'quantity', e.target.value)}
                        required
                      />
                      {form.items.length > 1 && (
                        <button type="button" className="btn btn-sm btn-danger" onClick={() => removeItem(i)}>✕</button>
                      )}
                    </div>
                  );
                })}
              </div>

              <div style={{ textAlign: 'right', color: '#555', fontSize: 14, marginBottom: 4 }}>
                Estimated Total: <strong>₹{estimatedTotal().toFixed(2)}</strong>
              </div>

              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowCreate(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Place Order</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Order Detail Modal ── */}
      {showDetail && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowDetail(null)}>
          <div className="modal modal-wide">
            <h2 className="modal-title">Order #{showDetail.id}</h2>

            <div className="modal-info">
              <div><strong>Customer:</strong> <span>{showDetail.customer.name}</span></div>
              <div><strong>Email:</strong> <span>{showDetail.customer.email}</span></div>
              <div><strong>Phone:</strong> <span>{showDetail.customer.phone}</span></div>
              <div><strong>Status:</strong> <span className="badge badge-pending">{showDetail.status}</span></div>
              <div><strong>Date:</strong> <span>{new Date(showDetail.created_at).toLocaleString('en-IN')}</span></div>
            </div>

            <table>
              <thead>
                <tr><th>Product</th><th>SKU</th><th>Qty</th><th>Unit Price</th><th>Subtotal</th></tr>
              </thead>
              <tbody>
                {showDetail.items.map(item => (
                  <tr key={item.id}>
                    <td>{item.product.name}</td>
                    <td><code style={{ fontSize: 12 }}>{item.product.sku}</code></td>
                    <td>{item.quantity}</td>
                    <td>₹{item.unit_price.toFixed(2)}</td>
                    <td>₹{(item.quantity * item.unit_price).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="order-total">Total: ₹{showDetail.total_amount.toFixed(2)}</div>

            <div className="form-actions">
              <button className="btn btn-primary" onClick={() => setShowDetail(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
