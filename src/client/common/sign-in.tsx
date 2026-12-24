import React from 'react'
import { GithubFilled } from '@ant-design/icons'
import { Button } from 'antd'
import AppControls from './app-controls'
import Links from './links'
import Footer from './footer'
import LangSelect from '../locales/lang-select'
import { getLang, t } from '../locales/lang'

interface SignInProps {
  loading: boolean
  onLogin: () => void
  admin?: boolean
}

export default function SignIn ({ loading, onLogin, admin = false }: SignInProps): JSX.Element {
  return (
    <div className='wrap'>
      <AppControls><LangSelect /></AppControls>
      <section className='sign-in'>
        <div className='sign-in-art' aria-hidden='true' />
        <div className='sign-in-copy'>
          <h1>{admin ? 'Electerm Cloud Admin' : t('signIn')}</h1>
          {!admin && <p>{t('signInDesc')}</p>}
          <Button
            type='primary'
            icon={<GithubFilled />}
            onClick={onLogin}
            loading={loading}
            size='large'
          >
            {t('loginWithGitHub')}
          </Button>
          {!admin && (
            <p className='login-agreement-notice'>
              {t('loginAgreeNotice')}{' '}
              <a href={getLang() === 'zh' ? '/zh-cn/agreement' : '/agreement'} target='_blank' rel='noreferrer'>
                {t('agreement')}
              </a>
            </p>
          )}
        </div>
      </section>
      <Links />
      <Footer />
    </div>
  )
}
