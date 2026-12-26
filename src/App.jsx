import { lazy, Suspense } from 'react'
import { HashRouter, Route, Routes } from 'react-router-dom'
import PageGuard from '@/components/PageGuard'
import { calculators, stackUp } from '@/lib/tools'
import About from '@/pages/About'
import Home from '@/pages/Home'
import Loading from '@/pages/Loading'
import NotBuilt from '@/pages/NotBuilt'
import NotFound from '@/pages/NotFound'

// Loaded only when opened, so the home page doesn't download the unit and equation libraries
const built = {
  '/solver/bolts': lazy(() => import('@/pages/Bolts')),
  '/solver/beam': lazy(() => import('@/pages/Beam')),
  '/solver/bearings': lazy(() => import('@/pages/Bearings')),
  '/solver/fits': lazy(() => import('@/pages/Fits')),
  '/solver/thermal': lazy(() => import('@/pages/Thermal')),
  '/stack-up': lazy(() => import('@/pages/StackUp')),
}

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        {[...calculators, stackUp].map(({ path, title }) => {
          const Tool = built[path]
          const element = Tool ? (
            <PageGuard key={path} title={title}>
              <Suspense fallback={<Loading title={title} />}>
                <Tool />
              </Suspense>
            </PageGuard>
          ) : (
            <NotBuilt title={title} />
          )
          return <Route key={path} path={path} element={element} />
        })}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </HashRouter>
  )
}
