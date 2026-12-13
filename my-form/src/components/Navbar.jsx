import { useState } from 'react'
import { useNavigate, NavLink } from 'react-router-dom'
import { toast } from 'react-toastify'
import { useDispatch, useSelector } from 'react-redux'
import { logoutUser, updateProfile } from '../store/profileSlice'
import { resetSections } from '../store/sectionsSlice'
import { FaBars, FaTimes } from 'react-icons/fa'

export default function Navbar() {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const user = useSelector(state => state.profile.user)
  const [isOpen, setIsOpen] = useState(false)

  const handleLogout = () => {
    dispatch(logoutUser())
    dispatch(updateProfile({ 
        name: '', cnic: '', dob: '', email: '', 
        phoneNumber: '', gender: '', maritalStatus: '', about: '', 
        profilePhoto: null, profilePhotoPreview: null 
    }))
    dispatch(resetSections())
    toast.success('Logged out successfully!')
    navigate('/login')
  }

  return (
    <nav className="navbar-custom">
      <div className="navbar-container">
        <span className="navbar-brand-text">My Form App</span>
        
        <button 
          className="navbar-toggler-btn" 
          type="button" 
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
        </button>

        <div className={`navbar-collapse-custom ${isOpen ? 'show' : ''}`}>
          <div className="navbar-links">
            {user?.role === 'admin' && (
              <NavLink to="/admin" className={({ isActive }) => `nav-link-custom ${isActive ? 'active' : ''}`} onClick={() => setIsOpen(false)}>
                Admin Dashboard
              </NavLink>
            )}
            
            <NavLink to="/form" className={({ isActive }) => `nav-link-custom ${isActive ? 'active' : ''}`} onClick={() => setIsOpen(false)}>
              Form
            </NavLink>
            
            <button className="logout-btn" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}