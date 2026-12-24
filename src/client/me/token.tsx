import React from 'react'
import {
  Button,
  Popconfirm,
  message,
  Spin
} from 'antd'
import {
  DeleteOutlined,
  CopyOutlined,
  ReloadOutlined,
  EyeFilled,
  EyeInvisibleOutlined,
  DownloadOutlined,
  JavaScriptOutlined,
  EditOutlined
} from '@ant-design/icons'
import dayjs from 'dayjs'
import { TokenDef1 } from './interface'
import { t } from '../locales/lang'

export default function Tokens (props: any): JSX.Element {
  const {
    token,
    reToken,
    delToken,
    toggleTokenShow,
    downloadData,
    previewData,
    onEdit
  } = props
  const {
    id,
    lastUseTime,
    useCount,
    dataId,
    show,
    name
  } = token as TokenDef1

  function copy (): void {
    void navigator.clipboard.writeText(id)
    void message.success('Token Copied')
  }

  function del (): void {
    delToken(id)
  }

  function re (): void {
    reToken(id)
  }

  function toggle (): void {
    toggleTokenShow(id)
  }

  function preview (): void {
    previewData(dataId)
  }

  function download (): void {
    downloadData(dataId)
  }

  function openEdit (): void {
    onEdit(id, name)
  }
  const loading = props.loading === id || props.loading === dataId
  const visibilityLabel = t(show ? 'hideToken' : 'showToken')
  return (
    <Spin spinning={loading}>
      <article className='token-item'>
        <div className='token-heading'>
          <div>
            {(name ?? '').trim() === '' ? t('unnamedToken') : name}
            <Button
              type='text'
              icon={<EditOutlined />}
              onClick={openEdit}
              aria-label={t('editToken')}
              title={t('editToken')}
            />
          </div>
          <div className='token-meta'>
            <span>{t('lastUseTime')}: {useCount === 0 ? t('never') : dayjs(lastUseTime).format('YYYY-MM-DD HH:mm:ss')}</span>
            <span>{t('useCount')}: {useCount}</span>
          </div>
        </div>
        <div className='token-value'>
          <code>{show ? id : '••••••••' + id.slice(-4)}</code>
          <Button
            type='text'
            icon={show ? <EyeInvisibleOutlined /> : <EyeFilled />}
            onClick={toggle}
            aria-label={visibilityLabel}
            title={visibilityLabel}
          />
          <Button onClick={copy} icon={<CopyOutlined />}>
            {t('copy')}
          </Button>
        </div>
        <div className='token-actions'>
          <Button onClick={preview} icon={<JavaScriptOutlined />}>
            {t('previewData')}
          </Button>
          <Button onClick={download} icon={<DownloadOutlined />}>
            {t('downloadData')}
          </Button>
          <Popconfirm
            title={t('areYouSureToRegenerate')}
            onConfirm={re}
            okText={t('regenerate')}
            cancelText={t('cancel')}
          >
            <Button icon={<ReloadOutlined />}>
              {t('regenerate')}
            </Button>
          </Popconfirm>
          <Popconfirm
            title={t('areYouSureToDelete')}
            onConfirm={del}
            okText={t('delete')}
            cancelText={t('cancel')}
          >
            <Button danger icon={<DeleteOutlined />}>
              {t('delete')}
            </Button>
          </Popconfirm>
        </div>
      </article>
    </Spin>
  )
}
