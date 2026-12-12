import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { useStore } from '../../store';
import { RoleBadge } from '../../components/ui';

export default function Settings() {
    const { session, updateProfile, settings, updateSettings, can } = useStore();
    const canEditSite = can('settings.site');

    const [profile, setProfile] = useState({ name: session.name, email: session.email });
    const [site, setSite] = useState({
        storeName: settings.storeName,
        announcement: settings.announcement,
        maintenance: settings.maintenance,
    });

    const saveProfile = (e) => {
        e.preventDefault();
        updateProfile(profile.name, profile.email);
        toast.success('Profile updated.');
    };

    const saveSite = (e) => {
        e.preventDefault();
        updateSettings(site);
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
                                </fieldset>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
