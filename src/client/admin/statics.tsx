import React from 'react'

interface StaticResult {
  [key: string]: number
}

export default function Statics ({ statics }: { statics: StaticResult }): JSX.Element {
  return (
    <section className='admin-overview'>
      <h2>Admin overview</h2>
      <dl>
        <div><dt>Users</dt><dd>{statics.userCount ?? 0}</dd></div>
        <div><dt>Tokens</dt><dd>{statics.tokenCount ?? 0}</dd></div>
        <div><dt>Token uses</dt><dd>{statics.tokenUseCount ?? 0}</dd></div>
      </dl>
    </section>
  )
}
