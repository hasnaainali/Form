import { useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { registerSchema, validateStepByStep } from '../utils/validationSchemas'
import { FaEye, FaEyeSlash } from 'react-icons/fa'

export default function RegisterForm({ setActiveTab }) {
    const [form, setForm] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'user',
    })
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

    const handleRegister = async (e) => {
        e.preventDefault()

        const error = validateStepByStep(registerSchema, form)
        if (error) return toast.error(error)

        try {
            const { confirmPassword, ...dataToSend } = form;  
            
            await axios.post('http://localhost:5000/api/users/register', dataToSend)
            
            toast.success('Registration successful! Please login.')
            
            setForm({ name: '', email: '', password: '', confirmPassword: '', role: 'user' })
            
            setTimeout(() => {
                setActiveTab('login')
            }, 3000);

        } catch (error) {
            if (error.response && error.response.data && error.response.data.message) {
                toast.error(error.response.data.message)
            } else {
                toast.error('Registration failed. Backend might be down.')
            }
        }
    }


    return (
        <form onSubmit={handleRegister}>
            <div className="mb-3">
                <label className="auth-label">Full Name</label>
                <input type="text" name="name" className="auth-input" placeholder="Enter full name" value={form.name} onChange={handleChange} />
            </div>

            <div className="mb-3">
                <label className="auth-label">Email</label>
                <input type="email" name="email" className="auth-input" placeholder="Enter email" value={form.email} onChange={handleChange} />
            </div>

            <div className="mb-3">
                <label className="auth-label">Password</label>
                <div className="password-wrapper">
                    <input 
                        type={showPassword ? "text" : "password"} 
                        name="password" 
                        className="auth-input" 
                        placeholder="Enter password" 
                        value={form.password} 
                        onChange={handleChange} 
                    />
                    <span 
                        className="password-toggle"
                        onClick={() => setShowPassword(!showPassword)}
                    >
                        {showPassword ? <FaEyeSlash /> : <FaEye />}
                    </span>
                </div>
            </div>

            <div className="mb-3">
                <label className="auth-label">Confirm Password</label>
                <div className="password-wrapper">
                    <input 
                        type={showConfirmPassword ? "text" : "password"} 
                        name="confirmPassword" 
                        className="auth-input" 
                        placeholder="Confirm password" 
                        value={form.confirmPassword} 
                        onChange={handleChange} 
                    />
                    <span 
                        className="password-toggle"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    >
                        {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                    </span>
                </div>
            </div>

            <div className="mb-3">
                <label className="auth-label">Role</label>
                <select name="role" className="form-select-auth" value={form.role} onChange={handleChange}>
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                </select>
            </div>

            <button type="submit" className="auth-btn">Register</button>

            <div className="auth-footer-text">
                <span className="auth-footer-muted">Already have an account? </span>
                <span 
                    className="auth-footer-link"
                    onClick={() => setActiveTab('login')} 
                >
                    Login
                </span>
            </div>
        </form>
    )
}