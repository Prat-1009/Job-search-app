/* eslint-disable import/no-unresolved */
import {Component} from 'react'
import Cookies from 'js-cookie'
import Loader from 'react-loader-spinner'
import API_BASE from '../../config'

import './index.css'

const apiStatusConstants = {
  initial: 'INITIAL',
  success: 'SUCCESS',
  failure: 'FAILURE',
  inProgress: 'IN_PROGRESS',
}

class AboutJobItem extends Component {
  state = {jobData: {}, apiStatus: apiStatusConstants.initial}

  componentDidMount() {
    this.getJobData()
  }

  getFormattedData = data => ({
    companyLogoUrl: data.company_logo_url,
    employmentType: data.employment_type,
    id: data.id,
    jobDescription: data.job_description,
    location: data.location,
    rating: data.rating,
    title: data.title,
  })

  getJobData = async () => {
    this.setState({apiStatus: apiStatusConstants.inProgress})
    // eslint-disable-next-line react/prop-types
    const {match} = this.props
    const {params} = match
    const {id} = params
    const jwtToken = Cookies.get('jwt_token')
    const jobDetailsApiUrl = `${API_BASE}/jobs/${id}`
    const optionsJobData = {
      headers: {Authorization: `Bearer ${jwtToken}`},
      method: 'GET',
    }
    const responseJobData = await fetch(jobDetailsApiUrl, optionsJobData)
    if (responseJobData.ok === true) {
      const fetchedJobData = await responseJobData.json()
      const updatedData = this.getFormattedData(fetchedJobData.job_details)
      this.setState({
        jobData: updatedData,
        apiStatus: apiStatusConstants.success,
      })
    } else {
      this.setState({apiStatus: apiStatusConstants.failure})
    }
  }

  render() {
    const {jobData, apiStatus} = this.state
    const renderJob = apiStatus === apiStatusConstants.success

    return (
      <div className="job-item-container">
        {renderJob ? (
          <div className="job-card">
            <img
              src={jobData.companyLogoUrl}
              alt="company logo"
              className="company-logo"
            />
            <div className="job-content">
              <h1 className="job-title">{jobData.title}</h1>
              <p className="job-description">{jobData.jobDescription}</p>
              <div className="job-meta">
                <p className="job-location">{jobData.location}</p>
                <p className="job-rating">{jobData.rating}</p>
                <p className="job-employment-type">{jobData.employmentType}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="job-item-loader-container" data-testid="loader">
            <Loader type="ThreeDots" color="#ffffff" height="50" width="50" />
          </div>
        )}
      </div>
    )
  }
}

export default AboutJobItem
