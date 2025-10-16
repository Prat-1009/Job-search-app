/* eslint-disable prettier/prettier */
const bcrypt = require('bcryptjs')

const store = {
  users: [],
  jobs: [],
}

async function ensureSeeded() {
  if (!store.users.length) {
    const passwordHash = await bcrypt.hash('demo123', 10)
    store.users.push({
      _id: 'u1',
      id: 'u1',
      username: 'demo',
      email: 'demo@example.com',
      passwordHash,
      fullName: 'Demo User',
      profileImageUrl: 'https://assets.ccbp.in/frontend/react-js/profile-img.png',

      shortBio: 'Software developer and tech enthusiast',
    })
  }
  if (!store.jobs.length) {
    const base = {
      companyLogoUrl: 'https://assets.ccbp.in/frontend/react-js/jobby-app-facebook-img.png',

      companyWebsiteUrl: 'https://example.com',
      packagePerAnnum: '12 LPA',
      rating: 4.2,
      lifeAtCompany: {
        description: 'Great place to work',
        imageUrl:
          'https://assets.ccbp.in/frontend/react-js/jobby-app-life-at-company-img.png',
      },
      skills: [
        {
          name: 'React',
          imageUrl:
            'https://assets.ccbp.in/frontend/react-js/jobby-app-react-img.png',
        },

        {
          name: 'Node',
          imageUrl:
            'https://assets.ccbp.in/frontend/react-js/jobby-app-node-img.png',
        },
      ],
    }
    store.jobs.push(
      {
        ...base,
        _id: 'j1',
        id: 'j1',
        title: 'Frontend Developer',
        employmentType: 'FULLTIME',
        location: 'Bengaluru',
        jobDescription: 'Build UIs',
      },

      {
        ...base,
        _id: 'j2',
        id: 'j2',
        title: 'Backend Developer',
        employmentType: 'FULLTIME',
        location: 'Hyderabad',
        jobDescription: 'Build APIs',
      },

      {
        ...base,
        _id: 'j3',
        id: 'j3',
        title: 'Intern - Web',
        employmentType: 'INTERNSHIP',
        location: 'Remote',
        jobDescription: 'Assist team',
      },
    )
  }
}

module.exports = {store, ensureSeeded}
