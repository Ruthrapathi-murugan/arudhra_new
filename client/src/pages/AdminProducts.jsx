import React from "react";
import { useEffect, useState } from "react";
import { api } from "../api.js";

const emptyProduct = {
  name: "",
  category: "",
  description: "",
  price: "",
  mrp: "",
  image: "",
  stock: "",
  isFeatured: false
};

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyProduct);
  const [editingId, setEditingId] = useState("");
  const [message, setMessage] = useState("");

  function loadProducts() {
    api("/products").then(setProducts).catch((err) => setMessage(err.message));
  }

  useEffect(loadProducts, []);

  function updateField(event) {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
  }

  async function onSubmit(event) {
    event.preventDefault();
    const payload = {
      ...form,
      price: Number(form.price),
      mrp: Number(form.mrp),
      stock: Number(form.stock)
    };
    try {
      if (editingId) {
        await api(`/products/${editingId}`, { method: "PUT", body: JSON.stringify(payload) });
        setMessage("Product updated");
      } else {
        await api("/products", { method: "POST", body: JSON.stringify(payload) });
        setMessage("Product created");
      }
      setForm(emptyProduct);
      setEditingId("");
      loadProducts();
    } catch (err) {
      setMessage(err.message);
    }
  }

  function editProduct(product) {
    setEditingId(product._id);
    setForm({
      name: product.name,
      category: product.category,
      description: product.description,
      price: product.price,
      mrp: product.mrp,
      image: product.image,
      stock: product.stock,
      isFeatured: product.isFeatured
    });
  }

  async function deleteProduct(id) {
    await api(`/products/${id}`, { method: "DELETE" });
    loadProducts();
  }

  return (
    <div className="admin-products">
      <form className="admin-form" onSubmit={onSubmit}>
        <h1>{editingId ? "Edit Product" : "Add Product"}</h1>
        {message && <p className="notice">{message}</p>}
        <label>Name<input name="name" value={form.name} onChange={updateField} required /></label>
        <label>Category<input name="category" value={form.category} onChange={updateField} required /></label>
        <label>Description<textarea name="description" value={form.description} onChange={updateField} required /></label>
        <label>Image URL<input name="image" value={form.image} onChange={updateField} required /></label>
        <div className="form-pair">
          <label>Price<input name="price" type="number" value={form.price} onChange={updateField} required /></label>
          <label>MRP<input name="mrp" type="number" value={form.mrp} onChange={updateField} required /></label>
        </div>
        <label>Stock<input name="stock" type="number" value={form.stock} onChange={updateField} required /></label>
        <label className="check-row"><input name="isFeatured" type="checkbox" checked={form.isFeatured} onChange={updateField} /> Featured</label>
        <button type="submit">{editingId ? "Save Product" : "Create Product"}</button>
      </form>

      <section className="admin-table-wrap">
        <h1>Products</h1>
        <table className="admin-table">
          <thead>
            <tr><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product._id}>
                <td>{product.name}</td>
                <td>{product.category}</td>
                <td>₹{product.price}</td>
                <td>{product.stock}</td>
                <td>
                  <button onClick={() => editProduct(product)}>Edit</button>
                  <button className="danger" onClick={() => deleteProduct(product._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
