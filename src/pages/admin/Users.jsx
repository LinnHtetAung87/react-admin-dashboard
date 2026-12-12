import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useStore, downloadCsv } from '../../store';
import { Modal, ConfirmModal, Pagination, StatusBadge, RoleBadge } from '../../components/ui';

const ROLES = ['Admin', 'Manager', 'Staff', 'Customer'];
const PAGE_SIZE = 6;
const emptyForm = { name: '', email: '', role: 'Customer', status: 'Active' };

export default function Users() {
    const { users, addUser, updateUser, deleteUser, can } = useStore();
    const [searchParams] = useSearchParams();
    const [search, setSearch] = useState(searchParams.get('q') || '');
    const [roleFilter, setRoleFilter] = useState(searchParams.get('role') || 'All');
    // Arriving from global search / notifications pre-filters the table.
    useEffect(() => {
        setSearch(searchParams.get('q') || '');
        if (searchParams.get('role')) setRoleFilter(searchParams.get('role'));
    }, [searchParams]);
    const [sortKey, setSortKey] = useState('joined');
    const [sortDir, setSortDir] = useState(-1);
    const [page, setPage] = useState(1);
    const [editing, setEditing] = useState(null); // null | 'new' | user
    const [form, setForm] = useState(emptyForm);
    const [formError, setFormError] = useState('');
    const [deleting, setDeleting] = useState(null);

    const canCreate = can('users.create');
    const canEdit = can('users.edit');
    const canDelete = can('users.delete');

    const filtered = useMemo(() => {
        let list = users.filter((u) =>
            (roleFilter === 'All' || u.role === roleFilter) &&
            (u.name.toLowerCase().includes(search.toLowerCase()) ||
                u.email.toLowerCase().includes(search.toLowerCase()))
        );
        list = [...list].sort((a, b) => {
            const av = a[sortKey]; const bv = b[sortKey];
            return (av < bv ? -1 : av > bv ? 1 : 0) * sortDir;
        });
        return list;
    }, [users, search, roleFilter, sortKey, sortDir]);

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    const toggleSort = (key) => {
        if (sortKey === key) setSortDir((d) => -d);
        else { setSortKey(key); setSortDir(1); }
    };
    const sortIcon = (key) => (sortKey === key ? (sortDir === 1 ? ' ▲' : ' ▼') : '');

    const openForm = (user) => {
        setForm(user ? { name: user.name, email: user.email, role: user.role, status: user.status } : emptyForm);
        setFormError('');
        setEditing(user || 'new');
    };

    const submitForm = (e) => {
        e.preventDefault();
        if (!form.name.trim()) return setFormError('Name is required.');
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return setFormError('Enter a valid email address.');
        const duplicate = users.some((u) => u.email.toLowerCase() === form.email.toLowerCase() && u.id !== editing?.id);
        if (duplicate) return setFormError('That email is already in use.');
        if (editing === 'new') {
            addUser(form);
            toast.success(`User ${form.name} added.`);
        } else {
            updateUser(editing.id, form);
            toast.success(`User ${form.name} updated.`);
        }
        setEditing(null);
    };

    const exportCsv = () => {
        downloadCsv('users.csv', [
            ['ID', 'Name', 'Email', 'Role', 'Status', 'Joined'],
            ...filtered.map((u) => [u.id, u.name, u.email, u.role, u.status, u.joined]),
        ]);
        toast.info('Users exported to CSV.');
    };

    return (
        <>
            <div className='d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3'>
                <h4 className='mb-0'>Users</h4>
                <div className='d-flex gap-2'>
                    <button className='btn btn-outline-secondary' onClick={exportCsv}>
                        <i className='bi bi-download me-1'></i>CSV
                    </button>
                    {canCreate && (
                        <button className='btn btn-primary' onClick={() => openForm(null)}>
                            <i className='bi bi-plus-lg me-1'></i>Add User
                        </button>
                    )}
                </div>
            </div>

            <div className='card border-0 shadow-sm'>
                <div className='card-body'>
                    <div className='row g-2 mb-3'>
                        <div className='col-md-6'>
                            <input className='form-control' placeholder='Search name or email…'
                                value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
                        </div>
                        <div className='col-md-3'>
                            <select className='form-select' value={roleFilter}
                                onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}>
                                <option>All</option>
                                {ROLES.map((r) => <option key={r}>{r}</option>)}
                            </select>
                        </div>
                    </div>
                    <div className='table-responsive'>
                        <table className='table table-hover align-middle'>
                            <thead>
                                <tr>
                                    <th role='button' onClick={() => toggleSort('name')}>Name{sortIcon('name')}</th>
                                    <th role='button' onClick={() => toggleSort('email')}>Email{sortIcon('email')}</th>
                                    <th role='button' onClick={() => toggleSort('role')}>Role{sortIcon('role')}</th>
                                    <th>Status</th>
                                    <th role='button' onClick={() => toggleSort('joined')}>Joined{sortIcon('joined')}</th>
                                    <th className='text-end'>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {pageItems.map((u) => (
                                    <tr key={u.id}>
                                        <td>
                                            <span className='avatar-circle avatar-sm me-2'>{u.name.charAt(0)}</span>
                                            {u.name}
                                        </td>
                                        <td>{u.email}</td>
                                        <td><RoleBadge role={u.role} /></td>
                                        <td><StatusBadge status={u.status} /></td>
                                        <td>{u.joined}</td>
                                        <td className='text-end'>
                                            {canEdit && (
                                                <button className='btn btn-sm btn-outline-primary me-1' onClick={() => openForm(u)} aria-label='Edit'>
                                                    <i className='bi bi-pencil'></i>
                                                </button>
                                            )}
                                            {canDelete && (
                                                <button className='btn btn-sm btn-outline-danger' onClick={() => setDeleting(u)} aria-label='Delete'>
                                                    <i className='bi bi-trash'></i>
                                                </button>
                                            )}
                                            {!canEdit && !canDelete && <span className='text-secondary small'>View only</span>}
                                        </td>
                                    </tr>
                                ))}
                                {pageItems.length === 0 && (
                                    <tr><td colSpan='6' className='text-center text-secondary py-4'>No users found.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                    <div className='d-flex justify-content-between align-items-center'>
                        <small className='text-secondary'>{filtered.length} user(s)</small>
                        <Pagination page={page} totalPages={totalPages} onPage={setPage} />
                    </div>
                </div>
            </div>

            {editing && (
                <Modal title={editing === 'new' ? 'Add User' : 'Edit User'} onClose={() => setEditing(null)}>
                    {formError && <div className='alert alert-danger py-2'>{formError}</div>}
                    <form onSubmit={submitForm}>
                        <div className='mb-3'>
                            <label className='form-label'>Name</label>
                            <input className='form-control' value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                        </div>
                        <div className='mb-3'>
                            <label className='form-label'>Email</label>
                            <input type='email' className='form-control' value={form.email}
                                onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                        </div>
                        <div className='row'>
                            <div className='col-6 mb-3'>
                                <label className='form-label'>Role</label>
                                <select className='form-select' value={form.role}
                                    onChange={(e) => setForm({ ...form, role: e.target.value })}>
                                    {ROLES.map((r) => <option key={r}>{r}</option>)}
                                </select>
                            </div>
                            <div className='col-6 mb-3'>
                                <label className='form-label'>Status</label>
                                <select className='form-select' value={form.status}
                                    onChange={(e) => setForm({ ...form, status: e.target.value })}>
                                    <option>Active</option>
                                    <option>Suspended</option>
                                </select>
                            </div>
                        </div>
                        <div className='d-flex justify-content-end gap-2'>
                            <button type='button' className='btn btn-secondary' onClick={() => setEditing(null)}>Cancel</button>
                            <button type='submit' className='btn btn-primary'>{editing === 'new' ? 'Add User' : 'Save Changes'}</button>
                        </div>
                    </form>
                </Modal>
            )}

            {deleting && (
                <ConfirmModal
                    title='Delete User'
                    message={`Delete ${deleting.name} (${deleting.email})? This cannot be undone.`}
                    onClose={() => setDeleting(null)}
                    onConfirm={() => {
                        deleteUser(deleting.id);
                        toast.success(`User ${deleting.name} deleted.`);
                        setDeleting(null);
                    }}
                />
            )}
        </>
    );
}
