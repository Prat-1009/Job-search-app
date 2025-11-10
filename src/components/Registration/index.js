import {Component} from 'react'
import {Redirect, Link} from 'react-router-dom'
import Cookies from 'js-cookie'
import './index.css'
import API_BASE from '../../config'
import {FadeIn, ScaleOnHover} from '../../animations/Motion'

class Registration extends Component {
  state = {
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    fullName: '',
    showSubmitError: false,
    errorMsg: '',
    showSuccessMessage: false,
    successMsg: '',
    validationErrors: {},
  }

  onChangeUsername = event => {
    this.setState({username: event.target.value})
  }

  onChangeEmail = event => {
    this.setState({email: event.target.value})
  }

  onChangePassword = event => {
    this.setState({password: event.target.value})
  }

  onChangeConfirmPassword = event => {
    this.setState({confirmPassword: event.target.value})
  }

  onChangeFullName = event => {
    this.setState({fullName: event.target.value})
  }

  validateForm = () => {
    const {username, email, password, confirmPassword, fullName} = this.state
    const errors = {}

    // Username validation
    if (!username.trim()) {
      errors.username = 'Username is required'
    } else if (username.length < 3) {
      errors.username = 'Username must be at least 3 characters'
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!email.trim()) {
      errors.email = 'Email is required'
    } else if (!emailRegex.test(email)) {
      errors.email = 'Please enter a valid email address'
    }

    // Password validation
    if (!password) {
      errors.password = 'Password is required'
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters'
    }

    // Confirm password validation
    if (!confirmPassword) {
      errors.confirmPassword = 'Please confirm your password'
    } else if (password !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match'
    }

    // Full name validation
    if (!fullName.trim()) {
      errors.fullName = 'Full name is required'
    } else if (fullName.length < 2) {
      errors.fullName = 'Full name must be at least 2 characters'
    }

    this.setState({validationErrors: errors})
    return Object.keys(errors).length === 0
  }

  onSubmitSuccess = jwtToken => {
    const {history} = this.props
    Cookies.set('jwt_token', jwtToken, {
      expires: 30,
    })
    this.setState({
      showSuccessMessage: true,
      successMsg: 'Registration successful! Redirecting to home...',
    })
    setTimeout(() => {
      history.replace('/home')
    }, 2000)
  }

  onSubmitFailure = errorMsg => {
    this.setState({errorMsg, showSubmitError: true})
  }

  submitForm = async event => {
    event.preventDefault()

    if (!this.validateForm()) {
      return
    }

    const {username, email, password, fullName} = this.state
    const userDetails = {
      username,
      email,
      password,
      full_name: fullName,
    }

    const apiUrl = `${API_BASE}/auth/register`
    const options = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userDetails),
    }

    try {
      const response = await fetch(apiUrl, options)
      const data = await response.json()

      if (response.ok === true) {
        this.onSubmitSuccess(data.jwt_token)
      } else {
        this.onSubmitFailure(
          data.error_msg || 'Registration failed. Please try again.',
        )
      }
    } catch (error) {
      this.onSubmitFailure('Registration failed. Please try again.')
    }
  }

  render() {
    const {
      username,
      email,
      password,
      confirmPassword,
      fullName,
      showSubmitError,
      errorMsg,
      showSuccessMessage,
      successMsg,
      validationErrors,
    } = this.state

    const token = Cookies.get('jwt_token')
    if (token !== undefined) {
      return <Redirect to="/home" />
    }

    return (
      <div className="registration-container">
        <FadeIn>
        <form className="form-container" onSubmit={this.submitForm}>
          <img
            src="https://assets.ccbp.in/frontend/react-js/logo-img.png"
            className="registration-website-logo"
            alt="website logo"
          />
          <h1 className="registration-title">Create Account</h1>

          <div className="input-container">
            <label className="input-label" htmlFor="fullName">
              FULL NAME
            </label>
            <input
              type="text"
              id="fullName"
              value={fullName}
              className="input-field"
              onChange={this.onChangeFullName}
              placeholder="Enter your full name"
            />
            {validationErrors.fullName && (
              <p className="validation-error">*{validationErrors.fullName}</p>
            )}
          </div>

          <div className="input-container">
            <label className="input-label" htmlFor="username">
              USERNAME
            </label>
            <input
              type="text"
              id="username"
              value={username}
              className="input-field"
              onChange={this.onChangeUsername}
              placeholder="Enter username"
            />
            {validationErrors.username && (
              <p className="validation-error">*{validationErrors.username}</p>
            )}
          </div>

          <div className="input-container">
            <label className="input-label" htmlFor="email">
              EMAIL
            </label>
            <input
              type="email"
              id="email"
              value={email}
              className="input-field"
              onChange={this.onChangeEmail}
              placeholder="Enter your email"
            />
            {validationErrors.email && (
              <p className="validation-error">*{validationErrors.email}</p>
            )}
          </div>

          <div className="input-container">
            <label className="input-label" htmlFor="password">
              PASSWORD
            </label>
            <input
              type="password"
              id="password"
              value={password}
              className="input-field"
              onChange={this.onChangePassword}
              placeholder="Enter password"
            />
            {validationErrors.password && (
              <p className="validation-error">*{validationErrors.password}</p>
            )}
          </div>

          <div className="input-container">
            <label className="input-label" htmlFor="confirmPassword">
              CONFIRM PASSWORD
            </label>
            <input
              type="password"
              id="confirmPassword"
              value={confirmPassword}
              className="input-field"
              onChange={this.onChangeConfirmPassword}
              placeholder="Confirm your password"
            />
            {validationErrors.confirmPassword && (
              <p className="validation-error">
                *{validationErrors.confirmPassword}
              </p>
            )}
          </div>

          <ScaleOnHover>
            <button type="submit" className="registration-button">
              Register
            </button>
          </ScaleOnHover>

          {showSubmitError && <p className="error-message">*{errorMsg}</p>}
          {showSuccessMessage && (
            <p className="success-message">*{successMsg}</p>
          )}

          <div className="login-link-container">
            <p className="login-text">Already have an account? </p>
            <Link to="/login" className="login-link">
              Login here
            </Link>
          </div>
        </form>
        </FadeIn>
      </div>
    )
  }
}

export default Registration
