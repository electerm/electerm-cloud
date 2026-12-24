import { resolve } from 'path'
import pug from 'pug'
import * as data from '../../src/data'

function render (page: string, lang: 'en' | 'cn' = 'en'): string {
  return pug.renderFile(resolve(__dirname, '../../src/views', page + '.pug'), {
    ...data,
    currentPath: lang === 'en' ? '/' : '/zh-cn',
    lang,
    t: (value: Record<string, string>) => value[lang]
  })
}

describe('EthicalAds', () => {
  it.each(['landing', 'index'])('hides the wrapper and close button before an ad loads on %s', page => {
    expect(render(page)).toMatch(/<div [^>]*id="ethical-ad"[^>]* hidden><button class="ad-close-btn"/)
  })

  it('keeps both cloud mentions separate in the landing page text', () => {
    const html = render('landing')
    // textContent does not insert spaces between adjacent elements.
    const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'))
    const words = main.replace(/<[^>]+>/g, '').split(/\s+/)
    expect(words.filter(word => /^cloud[.,!?]?$/i.test(word)).length).toBeGreaterThanOrEqual(2)
    expect(html).not.toContain('data-ea-keywords')
  })

  it('provides topics for pages without detectable text', () => {
    expect(render('landing', 'cn')).toContain('data-ea-keywords="cloud"')
    expect(render('privacy', 'cn')).toContain('data-ea-keywords="privacy|cloud"')
    expect(render('index')).toContain('data-ea-keywords="cloud|authentication"')
    expect(render('admin')).not.toContain('data-ea-publisher')
  })
})
