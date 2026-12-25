import { useEffect } from 'react'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import { SITE_NAME } from '@/lib/site'

// Header, column, and footer around every page. `wide` is for the calculator and stack-up pages.
export default function Page({ title, wide = false, children }) {
  useEffect(() => {
    document.title = title ? `${title} | ${SITE_NAME}` : SITE_NAME
    window.scrollTo(0, 0)
  }, [title])

  return (
    <div className="min-h-screen">
      <Header wide={wide} />
      <div
        className={`container mx-auto px-4 max-[760px]:px-7 pt-6 sm:pt-8 pb-4 md:pb-6 ${wide ? '' : 'max-w-3xl'}`}
      >
        <div className={wide ? 'max-w-4xl mx-auto' : ''}>
          <main>{children}</main>
          <Footer />
        </div>
      </div>
    </div>
  )
}
