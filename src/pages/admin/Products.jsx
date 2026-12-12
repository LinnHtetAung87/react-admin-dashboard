import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useStore, money } from '../../store';
import { Modal, ConfirmModal, Stars, ProductImage, ImageUpload } from '../../components/ui';

const emptyForm = { name: '', category: 'Audio', price: '', stock: '', rating: 4.5, emoji: '📦', image: '', description: '', visible: true };

export default function Products() {
    const { products, addProduct, updateProduct, deleteProduct, can } = useStore();
    const [searchParams] = useSearchParams();
    const [search, setSearch] = useState(searchParams.get('q') || '');
    const [category, setCategory] = useState('All');
    // Arriving from global search / notifications pre-filters the table.
    useEffect(() => { setSearch(searchParams.get('q') || ''); }, [searchParams]);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [formError, setFormError] = useState('');
    const [deleting, setDeleting] = useState(null);

    const canCreate = can('products.create');
    const canEdit = can('products.edit');
    const canDelete = can('products.delete');
    const canVisibility = can('products.visibility');
    const categories = useMemo(() => ['All', ...new Set(products.map((p) => p.category))], [products]);

    const filtered = products.filter((p) =>
        (category === 'All' || p.category === category) &&
        p.name.toLowerCase().includes(search.toLowerCase())
    );

    const openForm = (product) => {
        setForm(product ? { image: '', ...product } : emptyForm);
        setFormError('');
        setEditing(product || 'new');
    };

    const submitForm = (e) => {
        e.preventDefault();
        const price = parseFloat(form.price);
        const stock = parseInt(form.stock, 10);
        if (!form.name.trim()) return setFormError('Product name is required.');
        if (Number.isNaN(price) || price < 0) return setFormError('Enter a valid price.');
        if (Number.isNaN(stock) || stock < 0) return setFormError('Enter a valid stock quantity.');
        const data = { ...form, price, stock, rating: parseFloat(form.rating) || 0 };
        if (editing === 'new') {
            addProduct(data);
            toast.success(`Product "${data.name}" added.`);
        } else {
            updateProduct(editing.id, data);
            toast.success(`Product "${data.name}" updated.`);
        }
        setEditing(null);
    };

    const toggleVisible = (p) => {
        updateProduct(p.id, { visible: !p.visible });
        toast.info(`"${p.name}" is now ${!p.visible ? 'visible on' : 'hidden from'} the storefront.`);
    };

    return (
        <>
            <div className='d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3'>
                <h4 className='mb-0'>Products</h4>
                {canCreate && (
                    <button className='btn btn-primary' onClick={() => openForm(null)}>
                        <i className='bi bi-plus-lg me-1'></i>Add Product
                    </button>
                )}
            </div>

            <div className='row g-2 mb-3'>
                <div className='col-md-6'>
                    <input className='form-control' placeholder='Search products…'
                        value={search} onChange={(e) => setSearch(e.target.value)} />
                </div>
                <div className='col-md-3'>
                    <select className='form-select' value={category} onChange={(e) => setCategory(e.target.value)}>
                        {categories.map((c) => <option key={c}>{c}</option>)}
                    </select>
                </div>
            </div>

            <div className='card border-0 shadow-sm'>
                <div className='card-body'>
                    <div className='table-responsive'>
                        <table className='table table-hover align-middle'>
                            <thead>
                                <tr>
                                    <th>Product</th><th>Category</th><th>Price</th><th>Stock</th>
                                    <th>Rating</th><th>On Storefront</th><th className='text-end'>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((p) => (
                                    <tr key={p.id}>
                                        <td><span className='d-inline-flex align-items-center gap-2'><ProductImage product={p} className='admin-thumb' emojiClassName='admin-thumb-emoji' />{p.name}</span></td>
                                        <td><span className='badge bg-secondary'>{p.category}</span></td>
                                        <td>{money(p.price)}</td>
                                        <td>
                                            {p.stock === 0
                                                ? <span className='badge bg-danger'>Out of stock</span>
                                                : p.stock <= 5
                                                    ? <span className='badge bg-warning text-dark'>{p.stock} low</span>
                                                    : p.stock}
                                        </td>
                                        <td><Stars rating={p.rating} /></td>
                                        <td>
                                            <div className='form-check form-switch mb-0'>
                                                <input
                                                    className='form-check-input' type='checkbox'
                                                    checked={p.visible} disabled={!canVisibility}
                                                    onChange={() => toggleVisible(p)}
                                                    aria-label={`Toggle ${p.name} on storefront`}
                                                />
                                            </div>
                                        </td>
                                        <td className='text-end'>
                                            {(canEdit || canDelete) ? (
                                                <>
                                                    {canEdit && (
                                                        <button className='btn btn-sm btn-outline-primary me-1' onClick={() => openForm(p)} aria-label='Edit'>
                                                            <i className='bi bi-pencil'></i>
                                                        </button>
                                                    )}
                                                    {canDelete && (
                                                        <button className='btn btn-sm btn-outline-danger' onClick={() => setDeleting(p)} aria-label='Delete'>
                                                            <i className='bi bi-trash'></i>
                                                        </button>
                                                    )}
                                                </>
                                            ) : <span className='text-secondary small'>View only</span>}
                                        </td>
                                    </tr>
                                ))}
                                {filtered.length === 0 && (
                                    <tr><td colSpan='7' className='text-center text-secondary py-4'>No products found.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {editing && (
                <Modal title={editing === 'new' ? 'Add Product' : 'Edit Product'} onClose={() => setEditing(null)}>
                    {formError && <div className='alert alert-danger py-2'>{formError}</div>}
                    <form onSubmit={submitForm}>
                        <div className='mb-3'>
                            <label className='form-label'>Name</label>
                            <input className='form-control' value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                        </div>
                        <div className='row'>
                            <div className='col-6 mb-3'>
                                <label className='form-label'>Category</label>
                                <input className='form-control' value={form.category}
                                    onChange={(e) => setForm({ ...form, category: e.target.value })} required />
                            </div>
                            <div className='col-3 mb-3'>
                                <label className='form-label'>Emoji</label>
                                <input className='form-control text-center' value={form.emoji} maxLength='4'
                                    onChange={(e) => setForm({ ...form, emoji: e.target.value })} />
                            </div>
                            <div className='col-3 mb-3'>
                                <label className='form-label'>Rating</label>
                                <input type='number' step='0.1' min='0' max='5' className='form-control' value={form.rating}
                                    onChange={(e) => setForm({ ...form, rating: e.target.value })} />
                            </div>
                        </div>
                        <div className='row'>
                            <div className='col-6 mb-3'>
                                <label className='form-label'>Price (£)</label>
                                <input type='number' step='0.01' min='0' className='form-control' value={form.price}
                                    onChange={(e) => setForm({ ...form, price: e.target.value })} required />
                            </div>
                            <div className='col-6 mb-3'>
                                <label className='form-label'>Stock</label>
                                <input type='number' min='0' className='form-control' value={form.stock}
                                    onChange={(e) => setForm({ ...form, stock: e.target.value })} required />
                            </div>
                        </div>
                        <div className='mb-3'>
                            <ImageUpload
                                label='Product image'
                                value={form.image || ''}
                                onChange={(image) => setForm((f) => ({ ...f, image }))}
                                hint='Upload a photo — leave empty to use the emoji placeholder'
                            />
                        </div>
                        <div className='mb-3'>
                            <label className='form-label'>Description</label>
                            <textarea className='form-control' rows='2' value={form.description}
                                onChange={(e) => setForm({ ...form, description: e.target.value })} />
                        </div>
                        <div className='form-check form-switch mb-3'>
                            <input className='form-check-input' type='checkbox' id='visibleSwitch'
                                checked={form.visible} disabled={!canVisibility}
                                onChange={(e) => setForm({ ...form, visible: e.target.checked })} />
                            <label className='form-check-label' htmlFor='visibleSwitch'>Visible on storefront</label>
                        </div>
                        <div className='d-flex justify-content-end gap-2'>
                            <button type='button' className='btn btn-secondary' onClick={() => setEditing(null)}>Cancel</button>
                            <button type='submit' className='btn btn-primary'>{editing === 'new' ? 'Add Product' : 'Save Changes'}</button>
                        </div>
                    </form>
                </Modal>
            )}

            {deleting && (
                <ConfirmModal
                    title='Delete Product'
                    message={`Delete "${deleting.name}"? It will also disappear from the storefront.`}
                    onClose={() => setDeleting(null)}
                    onConfirm={() => {
                        deleteProduct(deleting.id);
                        toast.success(`Product "${deleting.name}" deleted.`);
                        setDeleting(null);
                    }}
                />
            )}
        </>
    );
}
