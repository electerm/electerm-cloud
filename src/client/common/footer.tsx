import React from 'react'
import { getLang, t } from '../locales/lang'

export default function Footer (): JSX.Element {
  const links = [
    {
      url: 'https://github.com/zxdong262',
      title: '@ZHAO Xudong'
    },
    {
      url: getLang() === 'zh' ? '/zh-cn/agreement' : '/agreement',
      title: t('agreement')
    },
    {
      url: getLang() === 'zh' ? '/zh-cn/privacy' : '/privacy',
      title: t('privacy')
    }
  ]
  return (
    <footer className='footer'>
      {
        links.map(item => {
          return (
            <a
              target='_blank'
              rel='noreferrer'
              href={item.url}
              key={item.url}
            >
              {item.title}
            </a>
          )
        })
      }
    </footer>
  )
}
