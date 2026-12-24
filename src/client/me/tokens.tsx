import React from 'react'
import Token from './token'
import { TokenDef } from './interface'
import { Spin, Button } from 'antd'
import { PlusCircleFilled } from '@ant-design/icons'
import { t } from '../locales/lang'

export default function Tokens (props: any): JSX.Element {
  const isLoading = props.loading === 'all'
  const disable = props.loading === 'add'
  return (
    <div className='tokens pd1y'>
      <h2>
        {t('tokens')}
        <Button
          onClick={props.handleAdd}
          loading={disable}
          disabled={isLoading}
          type='primary'
          icon={<PlusCircleFilled />}
        >
          {t('createNewToken')}
        </Button>
      </h2>
      <Spin spinning={isLoading}>
        {props.tokens.length === 0 && (
          <div className='empty-tokens'>{!isLoading && t('noTokens')}</div>
        )}
        {
          props.tokens.map((token: TokenDef) => {
            const itemProps = {
              token,
              reToken: props.reToken,
              delToken: props.delToken,
              toggleTokenShow: props.toggleTokenShow,
              loading: props.loading,
              downloadData: props.downloadData,
              previewData: props.previewData,
              onEdit: props.onEdit
            }
            return (
              <Token
                key={token.id}
                {...itemProps}
              />
            )
          })
        }
      </Spin>
    </div>
  )
}
