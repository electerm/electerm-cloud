import React from 'react'
import { GithubFilled } from '@ant-design/icons'

export default function UserInfo ({ user }: any): JSX.Element {
  const githubUrl = `https://github.com/${user.githubLogin as string}`
  return (
    <section className='profile'>
      <img src={user.avatarUrl} alt='' className='avatar' />
      <div>
        <h1>{user.name ?? user.githubLogin}</h1>
        <div className='profile-details'>
          <a target='_blank' rel='noreferrer' href={githubUrl}>
            <GithubFilled /> {user.githubLogin}
          </a>
          {user.email}
        </div>
      </div>
    </section>
  )
}
