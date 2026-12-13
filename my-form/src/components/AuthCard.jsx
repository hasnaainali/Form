import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import LoginForm from './LoginForm'
import RegisterForm from './RegisterForm'

export default function AuthCard({ defaultTab }) {
    const navigate = useNavigate()
    const [activeTab, setActiveTab] = useState(defaultTab || 'login')

    useEffect(() => {
        setActiveTab(defaultTab || 'login')
    }, [defaultTab])

    const handleTabChange = (tab) => {
        setActiveTab(tab)
        navigate(`/${tab}`)
    }

    return (
        <div className="card auth-card">
            <div className="auth-card-body">
                <div className="auth-tabs">
                    <button
                        type="button"
                        onClick={() => handleTabChange('login')}
                        className={`auth-tab-btn ${activeTab === 'login' ? 'active' : ''}`}
                    >
                        Login
                    </button>
                    <button
                        type="button"
                        onClick={() => handleTabChange('register')}
                        className={`auth-tab-btn ${activeTab === 'register' ? 'active' : ''}`}
                    >
                        Register
                    </button>
                </div>

                {activeTab === 'login' ? (
                    <LoginForm setActiveTab={handleTabChange} />
                ) : (
                    <RegisterForm setActiveTab={handleTabChange} />
                )}
            </div>
        </div>
    )
}