import {Component} from 'react'
import {AiOutlineSearch} from 'react-icons/ai'
import {Link} from 'react-router-dom'
import API_BASE from '../../config'
import {FadeIn, SlideUp} from '../../animations/Motion'
import './index.css'

class Explore extends Component {
  state = {
    searchInput: '',
    apiStatus: 'INITIAL',
    results: {},
    locationInput: '',
    providers: {linkedin: true, indeed: true, naukri: true},
  }

  componentDidMount() {
    this.fetchExternal()
  }

  onChangeSearch = event => {
    this.setState({searchInput: event.target.value})
  }

  onSubmitSearch = () => {
    this.fetchExternal()
  }

  onEnterSearch = event => {
    if (event.key === 'Enter') {
      this.fetchExternal()
    }
  }

  fetchExternal = async () => {
    const {searchInput, locationInput, providers} = this.state
    this.setState({apiStatus: 'IN_PROGRESS'})
    try {
      const active = Object.keys(providers).filter(p => providers[p])
      const provParam = active.join(',')
      const qs = new URLSearchParams()
      if (searchInput) qs.set('q', searchInput)
      if (locationInput) qs.set('location', locationInput)
      if (provParam) qs.set('providers', provParam)
      const res = await fetch(`${API_BASE}/providers/search?${qs.toString()}`)
      if (!res.ok) {
        this.setState({apiStatus: 'FAILURE'})
        return
      }
      const data = await res.json()
      this.setState({results: data.results || {}, apiStatus: 'SUCCESS'})
    } catch (_e) {
      this.setState({apiStatus: 'FAILURE'})
    }
  }

  onChangeLocation = event => {
    this.setState({locationInput: event.target.value})
  }

  onToggleProvider = event => {
    const {id, checked} = event.target
    this.setState(prev => ({providers: {...prev.providers, [id]: checked}}))
  }

  renderProviders() {
    const {results} = this.state
    const providers = Object.keys(results || {})
    if (!providers.length) return null
    return (
      <div className="explore-results">
        <h2 className="explore-title">Explore Jobs from Popular Platforms</h2>
        {providers.map(p => (
          <div key={p} className="explore-provider">
            <h3 className="explore-provider-name">{p}</h3>
            <ul className="explore-list">
              {(results[p] || []).map(item => (
                <SlideUp key={item.id}>
                  <li className="explore-item">
                    <div className="explore-card">
                      <h4 className="explore-job-title">{item.title}</h4>
                      <p className="explore-job-snippet">{item.snippet}</p>
                      <div className="explore-meta">
                        <span>{item.location}</span>
                        <span>{item.source}</span>
                      </div>
                      <a className="explore-apply" href={item.apply_url} target="_blank" rel="noreferrer">Apply</a>
                    </div>
                  </li>
                </SlideUp>
              ))}
            </ul>
          </div>
        ))}
      </div>
    )
  }

  renderContent() {
    const {apiStatus} = this.state
    if (apiStatus === 'IN_PROGRESS') {
      return (
        <div className="explore-skeletons">
          <div className="explore-skel-header" />
          <ul className="explore-list">
            {Array.from({length: 6}).map((_, i) => (
              <li key={i} className="explore-item">
                <div className="explore-card skel">
                  <div className="skel-line lg" />
                  <div className="skel-line" />
                  <div className="skel-line sm" />
                </div>
              </li>
            ))}
          </ul>
        </div>
      )
    }
    if (apiStatus === 'FAILURE') {
      return (
        <div className="explore-error">
          <p>Unable to load jobs. Please try again.</p>
          <button type="button" className="explore-retry" onClick={this.fetchExternal}>Retry</button>
        </div>
      )
    }
    return this.renderProviders()
  }

  render() {
    const {searchInput, locationInput, providers} = this.state
    return (
      <div className="explore-container">
        <FadeIn>
          <div className="explore-hero">
            <h1 className="explore-heading">Discover Jobs Without Signing In</h1>
            <p className="explore-sub">Search roles from multiple platforms. Sign up when you are ready to apply.</p>
            <div className="explore-search">
              <input
                type="search"
                className="explore-input"
                placeholder="Search roles (e.g., React, Backend, Designer)"
                value={searchInput}
                onChange={this.onChangeSearch}
                onKeyDown={this.onEnterSearch}
              />
              <input
                type="text"
                className="explore-input"
                placeholder="Location (e.g., Bengaluru)"
                value={locationInput}
                onChange={this.onChangeLocation}
                onKeyDown={this.onEnterSearch}
              />
              <button type="button" className="explore-button" onClick={this.onSubmitSearch}>
                <AiOutlineSearch className="explore-icon" />
              </button>
            </div>
            <div className="explore-filters">
              <label className="explore-filter"><input id="linkedin" type="checkbox" checked={providers.linkedin} onChange={this.onToggleProvider} /> LinkedIn</label>
              <label className="explore-filter"><input id="indeed" type="checkbox" checked={providers.indeed} onChange={this.onToggleProvider} /> Indeed</label>
              <label className="explore-filter"><input id="naukri" type="checkbox" checked={providers.naukri} onChange={this.onToggleProvider} /> Naukri</label>
            </div>
            <div className="explore-ctas">
              <Link to="/login" className="cta-link">Login</Link>
              <Link to="/register" className="cta-outline">Create Account</Link>
            </div>
          </div>
          {this.renderContent()}
        </FadeIn>
      </div>
    )
  }
}

export default Explore
