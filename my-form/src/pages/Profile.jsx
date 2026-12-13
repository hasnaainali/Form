import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { updateProfile, updateTokens } from '../store/profileSlice';
import { setSectionsData, addRecord, updateRecord, deleteRecord, resetSections } from '../store/sectionsSlice';
import { profileSchema, validateStepByStep } from '../utils/validationSchemas';
import Modal from '../components/Modal';
import Table from '../components/Table';
import CvDocument from '../components/CvDocument';
import { pdf } from '@react-pdf/renderer';

const endpoints = {
  education: '/Data/education.json', experience: '/Data/experience.json',
  skills: '/Data/skills.json', recommendation: '/Data/recommendation.json',
  baseFields: '/Data/baseFields.json'
};

export default function Profile() {
  const dispatch = useDispatch();
  const profile = useSelector(state => state.profile);
  const sections = useSelector(state => state.sections);
  const [appState, setAppState] = useState({ modal: { open: false, key: null, item: null }, isSubmitted: false, isSaving: false });
  const [isLoading, setIsLoading] = useState(true);
  const [savedFileName, setSavedFileName] = useState('');
  const [imagePreviewUrl, setImagePreviewUrl] = useState('');

  const fileInputRef = useRef(null);

  const authConfig = {
    headers: { Authorization: `Bearer ${profile.accessToken}` }
  };

  const getImagePath = (photo) => {
    if (!photo) return '';
    if (typeof photo === 'string') {
      if (photo.startsWith('http')) return photo;
      const cleanPath = photo.startsWith('/') ? photo : `/${photo}`;
      return `http://localhost:5000${cleanPath}`;
    }
    if (photo instanceof File) {
      return URL.createObjectURL(photo);
    }
    return '';
  };

  useEffect(() => {
    if (profile.profilePhoto) {
      const path = getImagePath(profile.profilePhoto);
      setImagePreviewUrl(path);

      if (typeof profile.profilePhoto === 'string') {
        setSavedFileName(profile.profilePhoto.split('/').pop());
      } else if (profile.profilePhoto instanceof File) {
        setSavedFileName(profile.profilePhoto.name);
      }
    } else if (profile.profilePhotoPreview) {
      setImagePreviewUrl(profile.profilePhotoPreview);
    } else {
      setImagePreviewUrl('');
      setSavedFileName('');
    }
  }, [profile.profilePhoto, profile.profilePhotoPreview]);

  useEffect(() => {
    if (profile.user?.id && !isLoading) {
      const draftProfile = { ...profile };
      delete draftProfile.user;
      delete draftProfile.profilePhoto;
      delete draftProfile.profilePhotoPreview;

      const existingDraft = localStorage.getItem(`formDraft_profile_${profile.user.id}`);
      if (existingDraft) {
        const parsed = JSON.parse(existingDraft);
        if (profile.profilePhoto) parsed.profilePhoto = profile.profilePhoto;
        if (profile.profilePhotoPreview) parsed.profilePhotoPreview = profile.profilePhotoPreview;
        localStorage.setItem(`formDraft_profile_${profile.user.id}`, JSON.stringify(parsed));
      } else {
        localStorage.setItem(`formDraft_profile_${profile.user.id}`, JSON.stringify(draftProfile));
      }
      localStorage.setItem(`formDraft_sections_${profile.user.id}`, JSON.stringify(sections));
    }
  }, [profile, sections, isLoading]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const results = await Promise.all(
          Object.entries(endpoints).map(async ([key, url]) => {
            try {
              const res = await axios.get(url);
              return [key, { ...res.data, records: res.data.records || [] }];
            } catch { return [key, { title: key, fields: [], columns: [], records: [] }]; }
          })
        );
        const loadedSections = Object.fromEntries(results);

        if (profile.user?.id) {
          const savedProfile = localStorage.getItem(`formDraft_profile_${profile.user.id}`);
          const savedSections = localStorage.getItem(`formDraft_sections_${profile.user.id}`);

          if (savedProfile && savedSections) {
            const parsedProfile = JSON.parse(savedProfile);
            const parsedSections = JSON.parse(savedSections);
            dispatch(updateProfile({ ...parsedProfile, user: profile.user }));
            Object.keys(loadedSections).forEach(k => {
              if (parsedSections[k]) loadedSections[k].records = parsedSections[k].records;
            });
          } else {
            try {
              const res = await axios.get(`http://localhost:5000/api/forms/my/${profile.user.id}`, authConfig);
              if (res.data && res.data.profile_data && res.data.profile_data.cnic) {
                dispatch(updateProfile({ ...res.data.profile_data, name: profile.user.name, email: profile.user.email }));
                loadedSections.education.records = res.data.education || [];
                loadedSections.experience.records = res.data.experience || [];
                loadedSections.skills.records = res.data.skills || [];
                loadedSections.recommendation.records = res.data.recommendation || [];
              } else {
                dispatch(updateProfile({ name: profile.user.name || '', email: profile.user.email || '', cnic: '', dob: '', phoneNumber: '', gender: '', maritalStatus: '', about: '', profilePhoto: null, profilePhotoPreview: null }));
                dispatch(resetSections());
              }
            } catch (err) {
              dispatch(updateProfile({ name: profile.user.name || '', email: profile.user.email || '', cnic: '', dob: '', phoneNumber: '', gender: '', maritalStatus: '', about: '', profilePhoto: null, profilePhotoPreview: null }));
              dispatch(resetSections());
            }
          }
        }
        dispatch(setSectionsData(loadedSections));
      } catch (error) { console.error(error); } finally { setIsLoading(false); }
    };
    loadData();
  }, [dispatch, profile.user?.id]);

  const handleChange = (e) => dispatch(updateProfile({ [e.target.name]: e.target.value }));

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSavedFileName(file.name);
      setImagePreviewUrl(URL.createObjectURL(file));
      dispatch(updateProfile({ profilePhoto: file, profilePhotoPreview: null }));
    }
  };

  const handleReset = async () => {
    if (!window.confirm("Are you sure you want to reset all form data?")) return;
    try { if (profile.user?.id) await axios.delete(`http://localhost:5000/api/forms/delete/${profile.user.id}`, authConfig); } catch (err) { }

    dispatch(updateProfile({ name: profile.user?.name || '', email: profile.user?.email || '', cnic: '', dob: '', phoneNumber: '', gender: '', maritalStatus: '', about: '', profilePhoto: null, profilePhotoPreview: null }));
    dispatch(resetSections());
    localStorage.removeItem(`formDraft_profile_${profile.user.id}`);
    localStorage.removeItem(`formDraft_sections_${profile.user.id}`);
    setAppState({ modal: { open: false, key: null, item: null }, isSubmitted: false, isSaving: false });
    setSavedFileName(''); setImagePreviewUrl('');
    toast.info('Form reset successfully');
  };

  const handleSubmitForm = async () => {
    if (!imagePreviewUrl && !profile.profilePhoto) return toast.error('Profile Photo is required');
    const error = validateStepByStep(profileSchema, profile);
    if (error) return toast.error(error);

    for (const [key, config] of Object.entries(sections)) {
      if (key === 'baseFields' || !config.title) continue;
      if (!config.records || config.records.length === 0) return toast.error(`Please add at least one record in ${config.title}.`);
    }

    setAppState(prev => ({ ...prev, isSaving: true }));

    try {
      const formData = new FormData();
      formData.append('userId', Number(profile.user.id));

      const profileToSend = { ...profile };
      delete profileToSend.profilePhotoPreview; delete profileToSend.user;
      delete profileToSend.accessToken; delete profileToSend.refreshToken; delete profileToSend.profilePhoto;

      if (profile.profilePhoto instanceof File) formData.append('profilePhoto', profile.profilePhoto);

      formData.append('profileData', JSON.stringify(profileToSend));
      formData.append('education', JSON.stringify(sections.education.records));
      formData.append('experience', JSON.stringify(sections.experience.records));
      formData.append('skills', JSON.stringify(sections.skills.records));
      formData.append('recommendation', JSON.stringify(sections.recommendation.records));

      const res = await axios.post('http://localhost:5000/api/forms/submit', formData, { ...authConfig, headers: { ...authConfig.headers, 'Content-Type': 'multipart/form-data' } });

      dispatch(updateProfile({ profilePhotoPreview: null, profilePhoto: res.data.profileData.profilePhoto }));
      setImagePreviewUrl(getImagePath(res.data.profileData.profilePhoto));
      setSavedFileName(res.data.profileData.profilePhoto.split('/').pop());

      setAppState(prev => ({ ...prev, isSubmitted: true, isSaving: false }));
      toast.success('Form saved successfully!');
    } catch (err) {
      if (err.response && err.response.data && err.response.data.message) {
        toast.error(err.response.data.message);
      } else {
        toast.error('Failed to save form');
      }
      setAppState(prev => ({ ...prev, isSaving: false }));
    }
  };

  const handleSaveModal = (formData) => {
    if (appState.modal.item) dispatch(updateRecord({ key: appState.modal.key, id: appState.modal.item.id, fields: formData }));
    else dispatch(addRecord({ key: appState.modal.key, fields: formData }));
    toast.success(`Record ${appState.modal.item ? 'updated' : 'added'}!`);
    setAppState(prev => ({ ...prev, modal: { open: false, key: null, item: null } }));
  };

  const handleDelete = (key, id) => {
    dispatch(deleteRecord({ key, id }));
    toast.info('Record deleted!');
  };

  const handleDownloadCV = async () => {
    try {
      const blob = await pdf(<CvDocument profile={{ ...profile, profilePhotoPreview: imagePreviewUrl }} sections={sections} baseFields={sections.baseFields?.fields || []} />).toBlob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url; link.download = `${profile.name || 'User'}_CV.pdf`;
      document.body.appendChild(link); link.click(); document.body.removeChild(link); URL.revokeObjectURL(url);
      toast.success('CV Downloaded Successfully!');
    } catch { toast.error('Failed to generate PDF'); }
  };

  const renderInput = (field) => {
    if (field.type === 'select') {
      return (
        <select className="form-select-custom" name={field.name} value={profile[field.name] || ''} onChange={handleChange}>
          <option value="">Select {field.label}</option>
          {field.options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
        </select>
      );
    }
    if (field.type === 'textarea') return <textarea className="form-textarea-custom" rows="1" name={field.name} value={profile[field.name] || ''} onChange={handleChange} placeholder={field.placeholder} />;
    return <input type={field.type} className="form-input-custom" name={field.name} value={profile[field.name] || ''} onChange={handleChange} placeholder={field.placeholder} maxLength={field.maxLength} />;
  };

  if (isLoading) return <div className="loading-text"><h4>Loading Data...</h4></div>;

  return (
    <div className="form-wrapper">
      <div className="form-layout">
        <div>
          <div className="profile-card">
            <div className="profile-card-body">
              {sections.baseFields && (
                <>
                  <h6 className="section-heading">{sections.baseFields.title}</h6>
                  <div className="row g-2 mb-3">
                    <div className="col-12 mb-3">
                      <label className="form-label-custom">Profile Photo</label>
                      <div className="photo-wrapper">
                        {imagePreviewUrl && <img src={imagePreviewUrl} alt="Preview" className="photo-preview" />}
                        <div className="photo-controls">
                          <button type="button" className="photo-btn" onClick={() => fileInputRef.current.click()}>Choose Image</button>
                          <span className="photo-filename">{savedFileName || 'No file chosen'}</span>
                        </div>
                        <input type="file" accept="image/png, image/jpeg, image/jpg" ref={fileInputRef} onChange={handlePhotoChange} style={{ display: 'none' }} />
                      </div>
                    </div>
                    {sections.baseFields.fields.map(field => (
                      <div className={field.col} key={field.name}>
                        <label className="form-label-custom">{field.label}</label>
                        {renderInput(field)}
                      </div>
                    ))}
                  </div>
                </>
              )}

              {Object.entries(sections).map(([key, config]) => {
                if (key === 'baseFields' || !config.title) return null;
                return (
                  <div key={key} className="section-block">
                    <div className="section-block-header">
                      <h6 className="section-block-title">{config.title}</h6>
                      <button
                        className="add-btn"
                        onClick={() => setAppState(prev => ({ ...prev, modal: { open: true, key, item: null } }))}
                      >
                        <span className="add-btn-text-full">Add {config.title}</span>
                        <span className="add-btn-text-short">Add</span>
                      </button>
                    </div>
                    <div className="table-responsive">
                      <Table columns={config.columns} records={config.records} onEdit={(item) => setAppState(prev => ({ ...prev, modal: { open: true, key, item } }))} onDelete={(id) => handleDelete(key, id)} />
                    </div>
                  </div>
                );
              })}

              <div className="form-actions">
                <button type="button" className="submit-btn" onClick={handleSubmitForm} disabled={appState.isSaving}>
                  {appState.isSaving ? 'Saving...' : 'Submit Form'}
                </button>
                <button type="button" className="reset-btn" onClick={handleReset}>
                  Reset Form
                </button>
              </div>
            </div>
          </div>
        </div>

        <div>
          <div className="preview-card">
            <div className="preview-header">
              <h6 className="preview-header-title">Form Data</h6>
              {appState.isSubmitted && (
                <button className="download-cv-btn" onClick={handleDownloadCV}>
                  Download CV
                </button>
              )}
            </div>
            <div className="preview-body">
              {!appState.isSubmitted ? (
                <div className="preview-empty"><p className="mb-0">Fill out the form and click Submit to see the preview.</p></div>
              ) : (
                <>
                  <div className="preview-user-header">
                    <div><h3 className="preview-user-name">{profile.name || 'User'}</h3></div>
                    {imagePreviewUrl && <img src={imagePreviewUrl} alt="Profile" className="preview-user-photo" />}
                  </div>

                  {sections.baseFields && (
                    <div className="preview-info-grid">
                      {sections.baseFields.fields.filter(f => f.name !== 'name').map(field => profile[field.name] && (
                        <div className="preview-info-item" key={field.name}>
                          <span className="preview-info-label">{field.label}</span>
                          <span className="preview-info-value">{profile[field.name]}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {Object.entries(sections).map(([key, config]) => key !== 'baseFields' && config.records?.length > 0 && (
                    <div key={key} className="preview-section">
                      <h5 className="preview-section-title">{config.title}</h5>
                      <div className="table-responsive">
                        <Table columns={config.columns} records={config.records} readOnly={true} />
                      </div>
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {appState.modal.open && sections[appState.modal.key] && (
        <Modal title={sections[appState.modal.key].title} fields={sections[appState.modal.key].fields} initialData={appState.modal.item} sectionKey={appState.modal.key} onSave={handleSaveModal} onClose={() => setAppState(prev => ({ ...prev, modal: { open: false, key: null, item: null } }))} />
      )}
    </div>
  );
}