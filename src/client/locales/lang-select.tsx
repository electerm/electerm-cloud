import React from 'react'
import { GlobalOutlined } from '@ant-design/icons'
import { Button } from 'antd'
import { getLang } from './lang'

export default function LangSelect (): JSX.Element {
  const isEnglish = getLang() === 'en'
  function handleChange (): void {
    window.localStorage.setItem('lang', isEnglish ? 'zh' : 'en')
    window.location.reload()
  }
  return (
    <Button type='text' onClick={handleChange} icon={<GlobalOutlined />}>
      {isEnglish ? '中文' : 'English'}
    </Button>
  )
}
