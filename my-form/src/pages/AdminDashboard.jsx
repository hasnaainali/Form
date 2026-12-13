import { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { pdf } from '@react-pdf/renderer';
import CvDocument from '../components/CvDocument';

export default function AdminDashboard() {
  const [usersData, setUsersData] = useState([]);
  const [viewUser, setViewUser] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = () => {
    axios.get('http://localhost:5000/api/forms/all')
      .then(res => setUsersData(res.data))
      .catch(() => toast.error("Failed to load users data"));
  };

  const handleDelete = async (userId) => {
    if (!window.confirm("Are you sure you want to delete this user's entire form?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/forms/delete/${userId}`);
      toast.success("Form deleted successfully");
      fetchUsers();
    } catch (err) {
      toast.error("Failed to delete");
    }
  };

  const handleDownloadCV = async (user) => {
    if (!user.profile_data) return toast.error("No profile data found to generate CV");
    try {
      const profile = user.profile_data || {};
      if (profile.profilePhoto && profile.profilePhoto.startsWith('/uploads')) {
        profile.profilePhotoPreview = `http://localhost:5000${profile.profilePhoto}`;
      }
      const sections = {
        education: { title: 'Education', columns: [{ key: 'degreeLevel', label: 'Level' }, { key: 'degreeNameMatric', computed: 'degree', label: 'Degree' }, { key: 'institute', label: 'Board' }, { key: 'startDate', label: 'Start' }, { key: 'endDate', label: 'Completion' }, { key: 'obtainedMarks', label: 'Obtained' }, { key: 'totalMarks', label: 'Total' }, { key: 'result', computed: 'education', label: 'Result' }], records: user.education || [] },
        experience: { title: 'Experience', columns: [{ key: 'company', label: 'Company' }, { key: 'role', label: 'Role' }, { key: 'startDate', label: 'Start' }, { key: 'endDate', label: 'End' }, { key: 'description', label: 'Description' }], records: user.experience || [] },
        skills: { title: 'Skills', columns: [{ key: 'skillName', label: 'Skill' }, { key: 'years', label: 'Years' }, { key: 'proficiency', label: 'Proficiency' }], records: user.skills || [] },
        recommendation: { title: 'Recommendations', columns: [{ key: 'name', label: 'Name' }, { key: 'relation', label: 'Relation' }, { key: 'contact', label: 'Contact' }, { key: 'message', label: 'Message' }], records: user.recommendation || [] }
      };
      const baseF = [
        { name: 'cnic', label: 'CNIC' }, { name: 'dob', label: 'Date of Birth' },
        { name: 'email', label: 'Email' }, { name: 'phoneNumber', label: 'Phone Number' },
        { name: 'gender', label: 'Gender' }, { name: 'maritalStatus', label: 'Marital Status' },
        { name: 'about', label: 'About Me' }
      ];
      const blob = await pdf(<CvDocument profile={profile} sections={sections} baseFields={baseF} />).toBlob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url; link.download = `${user.name || 'User'}_CV.pdf`;
      document.body.appendChild(link); link.click(); document.body.removeChild(link); URL.revokeObjectURL(url);
    } catch { toast.error("Failed to download CV"); }
  };

  return (
    <div className="admin-container">
      <div>
        <h3 className="admin-heading">Admin Dashboard</h3>
      </div>

      <div className="admin-card">
        <div className="admin-card-header">
          <h6 className="admin-card-header-title">All Registered Users & Forms</h6>
        </div>
        <div className="admin-card-body">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th style={{ textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {usersData.map(user => (
                <tr key={user.user_id}>
                  <td>{user.user_id}</td>
                  <td>{user.name}</td>
                  <td className="email-cell">{user.email}</td>
                  <td><span className={`admin-badge ${user.role === 'admin' ? 'admin-badge-admin' : 'admin-badge-user'}`}>{user.role}</span></td>
                  <td>{user.form_id ? <span className="admin-badge admin-badge-success">Submitted</span> : <span className="admin-badge admin-badge-secondary">Pending</span>}</td>
                  <td className="admin-actions-cell">
                    {user.form_id ? (
                      <div className="admin-actions-wrapper">
                        <button className="admin-action-btn admin-view-btn" onClick={() => setViewUser(user)}>View</button>
                        <button className="admin-action-btn admin-cv-btn" onClick={() => handleDownloadCV(user)}>CV</button>
                        <button className="admin-action-btn admin-delete-btn" onClick={() => handleDelete(user.user_id)}>Delete</button>
                      </div>
                    ) : (
                      <span className="admin-no-actions">No Actions</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {viewUser && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-dialog">
            <div className="admin-modal-content">
              <div className="admin-modal-header">
                <h5 className="admin-modal-title">User Profile: {viewUser.name}</h5>
                <button type="button" className="admin-modal-close" onClick={() => setViewUser(null)}>×</button>
              </div>
              <div className="admin-modal-body">
                <div className="admin-profile-header">
                  {viewUser.profile_data?.profilePhoto && (
                    <img src={`http://localhost:5000${viewUser.profile_data.profilePhoto}`} alt="Profile" className="admin-profile-photo" />
                  )}
                  <div>
                    <h3 className="admin-profile-name">{viewUser.profile_data?.name || viewUser.name}</h3>
                    <p className="admin-profile-contact">{viewUser.profile_data?.email} | {viewUser.profile_data?.phoneNumber}</p>
                  </div>
                </div>

                <h6 className="admin-section-title">Personal Information</h6>
                <div className="admin-info-grid">
                  <div className="admin-info-item"><strong>CNIC:</strong> {viewUser.profile_data?.cnic}</div>
                  <div className="admin-info-item"><strong>Date of Birth:</strong> {viewUser.profile_data?.dob}</div>
                  <div className="admin-info-item"><strong>Gender:</strong> {viewUser.profile_data?.gender}</div>
                  <div className="admin-info-item"><strong>Marital Status:</strong> {viewUser.profile_data?.maritalStatus}</div>
                  <div className="admin-info-item"><strong>About:</strong> {viewUser.profile_data?.about}</div>
                </div>

                {['education', 'experience', 'skills', 'recommendation'].map(secKey => {
                  const records = viewUser[secKey] || [];
                  if (records.length === 0) return null;
                  const validKeys = Object.keys(records[0].fields || {}).filter(key => records.some(rec => rec.fields[key] !== '' && rec.fields[key] !== null && rec.fields[key] !== undefined));

                  return (
                    <div key={secKey} className="admin-subsection">
                      <h6 className="admin-subsection-title">{secKey}</h6>
                      <div className="table-responsive">
                        <table className="admin-detail-table">
                          <thead>
                            <tr>{validKeys.map(k => <th key={k}>{k.replace(/([A-Z])/g, ' $1').trim()}</th>)}</tr>
                          </thead>
                          <tbody>
                            {records.map((rec, i) => (
                              <tr key={i}>{validKeys.map(k => <td key={k}>{rec.fields[k] || '-'}</td>)}</tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="admin-modal-footer">
                <button type="button" className="admin-modal-close-btn" onClick={() => setViewUser(null)}>Close</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}