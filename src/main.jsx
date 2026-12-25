import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter, Route, Routes } from 'react-router-dom'
import { calculators, stackUp } from '@/lib/tools'
import About from '@/pages/About'
import Home from '@/pages/Home'
import NotBuilt from '@/pages/NotBuilt'
import NotFound from '@/pages/NotFound'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HashRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        {[...calculators, stackUp].map(({ path, title }) => (
          <Route key={path} path={path} element={<NotBuilt title={title} />} />
        ))}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </HashRouter>
  </React.StrictMode>,
)
