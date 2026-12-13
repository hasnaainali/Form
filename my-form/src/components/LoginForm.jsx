import { useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { setUser } from '../store/profileSlice'
import { loginSchema, validateStepByStep } from '../utils/validationSchemas'
import { FaEye, FaEyeSlash } from 'react-icons/fa' 

export default function LoginForm({ setActiveTab }) { 
    const navigate = useNavigate()
    const dispatch = useDispatch()
    const [form, setForm] = useState({ email: '', password: '' })
    const [showPassword, setShowPassword] = useState(false) 

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

    const handleLogin = async (e) => {
        e.preventDefault()

        const error = validateStepByStep(loginSchema, form)
        if (error) return toast.error(error)

        try {
            const res = await axios.post('http://localhost:5000/api/users/login', form)
            const { accessToken, refreshToken, ...user } = res.data;

            dispatch(setUser({ user, accessToken, refreshToken }))
            toast.success('Login successful!')

            if (user.role === 'admin') {
                navigate('/admin', { replace: true })
            } else {
                navigate('/form', { replace: true })
            }
        } catch (error) {
            if (error.response && error.response.data && error.response.data.message) {
                toast.error(error.response.data.message)
            } else {
                toast.error('Login failed. Backend might be down.')
            }
        }
    }

    return (
        <div>
            <form onSubmit={handleLogin}>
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

                <button type="submit" className="auth-btn">Login</button>
            </form>

            <div className="auth-footer-text">
                <span className="auth-footer-muted">Don't have an account? </span>
                <span 
                    className="auth-footer-link"
                    onClick={() => setActiveTab('register')} 
                >
                    Sign up
                </span>
            </div>
        </div>
    )
}