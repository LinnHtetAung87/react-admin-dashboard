import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { Link } from 'react-router-dom';
import { useStore } from '../../store';
import { RoleBadge } from '../../components/ui';
import { loadSyncToken, saveSyncToken } from '../../serverSync';

const SYNC_STATUS = {
    checking: { badge: 'bg-secondary', icon: 'bi-arrow-repeat', label: 'Checking server…' },
    local: { badge: 'bg-secondary', icon: 'bi-cloud-slash', label: 'Local only (this browser)' },
    synced: { badge: 'bg-success', icon: 'bi-cloud-check', label: 'Synced with server' },
    syncing: { badge: 'bg-info text-dark', icon: 'bi-arrow-repeat', label: 'Syncing…' },
    error: { badge: 'bg-danger', icon: 'bi-cloud-slash', label: 'Sync error — using local data' },
    disabled: { badge: 'bg-warning text-dark', icon: 'bi-pause-circle', label: 'Sync turned off in this browser' },
};

export default function Settings() {
    const {
        session, updateProfile, settings, updateSettings, can,
        sync, setSyncEnabled, syncNow,
    } = useStore();
    const canEditSite = can('settings.site');
    const [syncToken, setSyncToken] = useState(loadSyncToken);
    const [syncBusy, setSyncBusy] = useState(false);
    const syncMeta = SYNC_STATUS[sync.status] || SYNC_STATUS.checking;

    const [profile, setProfile] = useState({ name: session.name, email: session.email });
    const [site, setSite] = useState({
        storeName: settings.storeName,
        announcement: settings.announcement,
        maintenance: settings.maintenance,
        deliveryFee: settings.deliveryFee ?? 4.99,
        freeDeliveryThreshold: settings.freeDeliveryThreshold ?? 50,
    });

    const saveProfile = (e) => {
        e.preventDefault();
        updateProfile(profile.name, profile.email);
        toast.success('Profile updated.');
    };

    const handleSyncNow = async () => {
        setSyncBusy(true);
        try { await syncNow(); } finally { setSyncBusy(false); }
    };

    const saveSite = (e) => {
        e.preventDefault();
        updateSettings({
            ...site,
            deliveryFee: Math.max(0, Number(site.deliveryFee) || 0),
            freeDeliveryThreshold: Math.max(0, Number(site.freeDeliveryThreshold) || 0),
        });
        toast.success('Storefront settings saved — live on the customer site now.');
    };

    return (
        <>
            <h4 className='mb-3'>Settings</h4>
            <div className='row g-3'>
                <div className='col-lg-6'>
                    <div className='card border-0 shadow-sm h-100'>
                        <div className='card-body'>
                            <h6 className='card-title mb-3'>My Profile <RoleBadge role={session.role} /></h6>
                            <form onSubmit={saveProfile}>
                                <div className='mb-3'>
                                    <label className='form-label'>Name</label>
                                    <input className='form-control' value={profile.name}
                                        onChange={(e) => setProfile({ ...profile, name: e.target.value })} required />
                                </div>
                                <div className='mb-3'>
                                    <label className='form-label'>Email</label>
                                    <input type='email' className='form-control' value={profile.email}
                                        onChange={(e) => setProfile({ ...profile, email: e.target.value })} required />
                                </div>
                                <button type='submit' className='btn btn-primary'>Save Profile</button>
                            </form>
                            <hr />
                            <div className='form-check form-switch'>
                                <input
                                    className='form-check-input' type='checkbox' id='themeSwitch'
                                    checked={settings.theme === 'dark'}
                                    onChange={(e) => {
                                        updateSettings({ theme: e.target.checked ? 'dark' : 'light' });
                                        toast.info(`${e.target.checked ? 'Dark' : 'Light'} mode on.`);
                                    }}
                                />
                                <label className='form-check-label' htmlFor='themeSwitch'>Dark mode</label>
                            </div>
                        </div>
                    </div>
                </div>

                <div className='col-lg-6'>
                    <div className='card border-0 shadow-sm h-100'>
                        <div className='card-body'>
                            <h6 className='card-title mb-3'>
                                <i className='bi bi-shop me-2'></i>Storefront Control
                                {!canEditSite && <span className='badge bg-secondary ms-2'>Admin only</span>}
                            </h6>
                            {!canEditSite && (
                                <div className='alert alert-secondary py-2'>
                                    Your role ({session.role}) can view these settings but only an Admin can change them.
                                </div>
                            )}
                            <form onSubmit={saveSite}>
                                <fieldset disabled={!canEditSite}>
                                    <div className='mb-3'>
                                        <label className='form-label'>Store name</label>
                                        <input className='form-control' value={site.storeName}
                                            onChange={(e) => setSite({ ...site, storeName: e.target.value })} required />
                                    </div>
                                    <div className='mb-3'>
                                        <label className='form-label'>Announcement banner</label>
                                        <input className='form-control' value={site.announcement}
                                            onChange={(e) => setSite({ ...site, announcement: e.target.value })}
                                            placeholder='Leave empty to hide the banner' />
                                    </div>
                                    <div className='row g-2 mb-3'>
                                        <div className='col-6'>
                                            <label className='form-label'>Delivery fee (£)</label>
                                            <input type='number' min='0' step='0.01' className='form-control'
                                                value={site.deliveryFee}
                                                onChange={(e) => setSite({ ...site, deliveryFee: e.target.value })} />
                                        </div>
                                        <div className='col-6'>
                                            <label className='form-label'>Free delivery over (£)</label>
                                            <input type='number' min='0' step='0.01' className='form-control'
                                                value={site.freeDeliveryThreshold}
                                                onChange={(e) => setSite({ ...site, freeDeliveryThreshold: e.target.value })} />
                                        </div>
                                        <small className='text-secondary'>
                                            Applied instantly in the customer bag and checkout.
                                            Keep the announcement banner in step with the threshold.
                                        </small>
                                    </div>
                                    <div className='form-check form-switch mb-3'>
                                        <input
                                            className='form-check-input' type='checkbox' id='maintenanceSwitch'
                                            checked={site.maintenance}
                                            onChange={(e) => setSite({ ...site, maintenance: e.target.checked })}
                                        />
                                        <label className='form-check-label' htmlFor='maintenanceSwitch'>
                                            Maintenance mode <span className='text-secondary'>(storefront shows a notice instead of shopping)</span>
                                        </label>
                                    </div>
                                    <button type='submit' className='btn btn-primary'>Save Storefront Settings</button>
                                    <div className='mt-3 small text-secondary'>
                                        Looking for colours, hero, fonts and layout?{' '}
                                        <Link to='/admin/design'>Open Frontend Design</Link>
                                        {' · '}Role permissions live in <Link to='/admin/roles'>Roles</Link> (Admin only).
                                    </div>
                                </fieldset>
                            </form>
                        </div>
                    </div>
                </div>

                <div className='col-12'>
                    <div className='card border-0 shadow-sm'>
                        <div className='card-body'>
                            <h6 className='card-title mb-3'>
                                <i className='bi bi-database me-2'></i>Server Sync (Neon)
                                <span className={`badge ${syncMeta.badge} ms-2`}>
                                    <i className={`bi ${syncMeta.icon} me-1`}></i>{syncMeta.label}
                                </span>
                                {!canEditSite && <span className='badge bg-secondary ms-2'>Admin only</span>}
                            </h6>
                            <p className='small text-secondary mb-3'>
                                Optional. When a <code>DATABASE_URL</code> (Neon Postgres) is set on the
                                server, products, orders, storefront settings/design, users and role
                                permissions are shared across browsers: the server copy loads on visit
                                and changes here are pushed back automatically. Without it — or with
                                sync off — everything stays in this browser's local storage and the
                                demo accounts keep working offline. Customer accounts, carts and
                                sessions are never synced.
                                {sync.configured === false && sync.enabled && (
                                    <> The server currently reports no database configured, so this
                                    browser is local-only.</>
                                )}
                                {sync.lastSyncedAt && (
                                    <> Last synced {new Date(sync.lastSyncedAt).toLocaleString()}.</>
                                )}
                                {sync.status === 'error' && sync.message && (
                                    <> <span className='text-danger'>{sync.message}.</span></>
                                )}
                            </p>
                            <div className='d-flex flex-wrap align-items-center gap-3'>
                                <div className='form-check form-switch mb-0'>
                                    <input
                                        className='form-check-input' type='checkbox' id='syncSwitch'
                                        checked={sync.enabled}
                                        disabled={!canEditSite}
                                        onChange={(e) => {
                                            setSyncEnabled(e.target.checked);
                                            toast.info(e.target.checked
                                                ? 'Server sync on — loading the server copy if one exists.'
                                                : 'Server sync off — this browser is local-only now.');
                                        }}
                                    />
                                    <label className='form-check-label' htmlFor='syncSwitch'>
                                        Sync with server <span className='text-secondary'>(this browser)</span>
                                    </label>
                                </div>
                                <button
                                    type='button' className='btn btn-outline-primary btn-sm'
                                    disabled={!sync.enabled || syncBusy || sync.status === 'syncing' || sync.status === 'checking'}
                                    onClick={handleSyncNow}
                                >
                                    <i className='bi bi-arrow-repeat me-1'></i>
                                    {sync.configured === true ? 'Sync now' : 'Re-check server'}
                                </button>
                            </div>
                            <div className='row g-2 align-items-end mt-2'>
                                <div className='col-md-6'>
                                    <label className='form-label small mb-1' htmlFor='syncToken'>
                                        Write token <span className='text-secondary'>(only if STORE_WRITE_TOKEN is set on the server)</span>
                                    </label>
                                    <input
                                        id='syncToken' type='password' className='form-control form-control-sm'
                                        value={syncToken} disabled={!canEditSite}
                                        placeholder='Leave empty if not set on the server'
                                        onChange={(e) => setSyncToken(e.target.value)}
                                    />
                                </div>
                                <div className='col-md-6'>
                                    <button
                                        type='button' className='btn btn-outline-secondary btn-sm'
                                        disabled={!canEditSite}
                                        onClick={() => {
                                            saveSyncToken(syncToken.trim());
                                            toast.success(syncToken.trim()
                                                ? 'Write token saved in this browser.'
                                                : 'Write token cleared.');
                                        }}
                                    >
                                        Save token
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
