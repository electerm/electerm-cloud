import React from 'react'
import { getLang, t } from '../locales/lang'

export default function Links (): JSX.Element {
  const links = [
    {
      url: getLang() === 'zh' ? '/zh-cn' : '/',
      title: t('backToHome')
    },
    {
      url: 'https://electerm.org',
      title: 'electerm.org'
    },
    {
      url: 'https://cloud.electerm.org',
      title: 'electerm online'
    },
    {
      url: 'https://github.com/electerm/electerm-web',
      title: 'electerm-web'
    },
    {
      url: 'https://github.com/electerm/electerm-web-docker',
      title: 'electerm-web-docker'
    },
    {
      url: 'https://theme.electerm.org',
      title: 'electerm theme'
    },
    {
      url: 'https://github.com/electerm/electerm-locales',
      title: 'electerm-locales'
    },
    {
      url: 'https://www.microsoft.com/store/apps/9NCN7272GTFF',
      title: 'Windows Store'
    },
    {
      url: 'https://snapcraft.io/electerm',
      title: 'Snap Store'
    },
    {
      url: 'https://github.com/electerm/electerm/wiki/Know-issues',
      title: 'Known issues'
    },
    {
      url: 'https://github.com/electerm/electerm/wiki/Troubleshoot',
      title: 'Troubleshoot'
    },
    {
      url: 'https://github.com/electerm/electerm/discussions',
      title: 'Discussion'
    },
    {
      url: 'https://electerm.org/sponsor-electerm.html',
      title: 'Sponsor Electerm'
    }
  ]
  return (
    <section className='resources'>
      <h2>{t('resources')}</h2>
      <div className='resource-links'>
        {links.map(item => (
          <a key={item.url} target='_blank' rel='noreferrer' href={item.url}>{item.title}</a>
        ))}
      </div>
    </section>
  )
}
