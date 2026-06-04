import React, { useState, useEffect } from 'react';
import { customersAPI, productsAPI, ordersAPI } from '../api';

export default function Dashboard() {
  const [stats, setStats] = useState({ customers: 0, products: 0, orders: 0 });
  const [lowStock, setLowStock] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [cRes, pRes, oRes] = await Promise.all([
          customersAPI.getAll(),
          productsAPI.getAll(),
          ordersAPI.getAll(),
        ]);
        setStats({
          customers: cRes.data.length,
          products: pRes.data.length,
          orders: oRes.data.length,
        });
        setLowStock(pRes.data.filter(p => p.quantity < 10));
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <div className="loading">Loading dashboard...</div>;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{stats.products}</div>
          <div className="stat-label">Total Products</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.customers}</div>
          <div className="stat-label">Total Customers</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.orders}</div>
          <div className="stat-label">Total Orders</div>
        </div>
        <div className="stat-card danger">
          <div className={`stat-value ${lowStock.length > 0 ? 'red' : ''}`}>{lowStock.length}</div>
          <div className="stat-label">Low Stock Products</div>
        </div>
      </div>

      {lowStock.length > 0 && (
        <div className="card">
          <div className="card-title">Low Stock Alert (qty &lt; 10)</div>
          <div className="table-container">
            <table>
              <thead>
                <tr><th>Product</th><th>SKU</th><th>Price</th><th>Qty Left</th></tr>
              </thead>
              <tbody>
                {lowStock.map(p => (
                  <tr key={p.id}>
                    <td>{p.name}</td>
                    <td>{p.sku}</td>
                    <td>₹{p.price.toFixed(2)}</td>
                    <td><span className="badge badge-warn">{p.quantity}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {lowStock.length === 0 && (
        <div className="card">
          <div style={{ textAlign: 'center', padding: '20px', color: '#15803d' }}>
            All products have sufficient stock.
          </div>
        </div>
      )}
    </div>
  );
}
