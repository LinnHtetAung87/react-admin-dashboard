import React, { useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useStore, PERMISSIONS } from '../../store';
import { RoleBadge } from '../../components/ui';

const EDITABLE_ROLES = ['Manager', 'Staff'];
const ROLE_BLURB = {
    Admin: 'Full access to everything. The Admin role is locked and cannot be edited, so you can never be locked out.',
    Manager: 'Day-to-day management. Permissions below can be adjusted.',
    Staff: 'Limited access by default. Permissions below can be adjusted.',
};

export default function Roles() {
    const { session, users, permissions, updatePermission, resetPermissions } = useStore();
    const navigate = useNavigate();
    const isAdmin = session?.role === 'Admin';

    useEffect(() => {
        if (!isAdmin) {
            toast.error('Only an Admin can manage roles & permissions.');
            navigate('/admin', { replace: true });
        }
    }, [isAdmin, navigate]);

    const counts = useMemo(() => {
        const c = { Admin: 0, Manager: 0, Staff: 0, Customer: 0 };
        users.forEach((u) => { if (u.role in c) c[u.role] += 1; });
        return c;
    }, [users]);

    const groups = useMemo(() => {
        const g = [];
        PERMISSIONS.forEach((perm) => {
            const existing = g.find((x) => x.name === perm.group);
            if (existing) existing.perms.push(perm);
            else g.push({ name: perm.group, perms: [perm] });
        });
        return g;
    }, []);

    if (!isAdmin) return null;

    const toggle = (role, perm, value) => {
        updatePermission(role, perm.key, value);
        toast.success(`${role} ${value ? 'can now' : 'can no longer'}: ${perm.label.toLowerCase()}.`);
    };

    return (
        <>
            <div className='d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3'>
                <h4 className='mb-0'>Roles &amp; Permissions</h4>
                <button
                    className='btn btn-outline-secondary'
                    onClick={() => { resetPermissions(); toast.info('Permissions reset to defaults.'); }}
                >
                    <i className='bi bi-arrow-counterclockwise me-1'></i>Reset to Defaults
                </button>
            </div>
            <p className='text-secondary'>
                Changes apply immediately across the admin panel and are saved in this browser.
                The Admin role always has every permission and cannot be changed.
            </p>

            <div className='row g-3 mb-4'>
                {['Admin', 'Manager', 'Staff'].map((role) => (
                    <div className='col-md-4' key={role}>
                        <div className='card border-0 shadow-sm h-100'>
                            <div className='card-body'>
                                <div className='d-flex align-items-center gap-2 mb-2'>
                                    <RoleBadge role={role} />
                                    <span className='text-secondary small'>
                                        {counts[role]} member{counts[role] === 1 ? '' : 's'}
                                    </span>
                                    {role === 'Admin' && <i className='bi bi-lock-fill text-secondary ms-auto' title='Locked'></i>}
                                </div>
                                <p className='text-secondary small mb-3'>{ROLE_BLURB[role]}</p>
                                <Link to={`/admin/users?role=${role}`} className='btn btn-sm btn-outline-primary'>
                                    View members
                                </Link>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className='card border-0 shadow-sm'>
                <div className='card-body'>
                    <div className='table-responsive'>
                        <table className='table align-middle mb-0 permission-table'>
                            <thead>
                                <tr>
                                    <th>Permission</th>
                                    <th className='text-center'><RoleBadge role='Admin' /> <i className='bi bi-lock-fill text-secondary'></i></th>
                                    <th className='text-center'><RoleBadge role='Manager' /></th>
                                    <th className='text-center'><RoleBadge role='Staff' /></th>
                                </tr>
                            </thead>
                            <tbody>
                                {groups.map((group) => (
                                    <React.Fragment key={group.name}>
                                        <tr className='permission-group-row'>
                                            <td colSpan='4'>{group.name}</td>
                                        </tr>
                                        {group.perms.map((perm) => (
                                            <tr key={perm.key}>
                                                <td>
                                                    {perm.label}
                                                    <span className='d-block text-secondary small'>{perm.key}</span>
                                                </td>
                                                <td className='text-center'>
                                                    <div className='form-check form-switch d-inline-block mb-0'>
                                                        <input
                                                            className='form-check-input' type='checkbox'
                                                            checked disabled
                                                            aria-label={`Admin always has ${perm.label}`}
                                                        />
                                                    </div>
                                                </td>
                                                {EDITABLE_ROLES.map((role) => (
                                                    <td className='text-center' key={role}>
                                                        <div className='form-check form-switch d-inline-block mb-0'>
                                                            <input
                                                                className='form-check-input' type='checkbox'
                                                                checked={Boolean(permissions[role]?.[perm.key])}
                                                                onChange={(e) => toggle(role, perm, e.target.checked)}
                                                                aria-label={`${role}: ${perm.label}`}
                                                            />
                                                        </div>
                                                    </td>
                                                ))}
                                            </tr>
                                        ))}
                                    </React.Fragment>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </>
    );
}
