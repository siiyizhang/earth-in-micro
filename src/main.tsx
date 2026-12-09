import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Analytics } from '@vercel/analytics/react'
import { HelmetProvider } from 'react-helmet-async'
import './index.css'
import AppIndex from './AppIndex.tsx'
import AppLowPoly from './AppLowPoly.tsx'
import AppLeisure from './AppLeisure.tsx'
import AppAbout from './AppAbout.tsx'
import AppBlog from './AppBlog.tsx'
import AppBlogPost from './AppBlogPost.tsx'

import WebAppRoute from './community/WebAppRoute'

import AppAIRoute from './AppAIRoute'

createRoot(document.getElementById('root')!).render(
  <HelmetProvider>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AppAIRoute />} />
        <Route path="/ai" element={<AppAIRoute />} />
        <Route path="/app/*" element={<WebAppRoute />} />
        <Route path="/index" element={<AppIndex />} />
        <Route path="/education" element={<AppLowPoly issStyle="line" />} />
        <Route path="/leisure" element={<AppLeisure issStyle="line" />} />
        <Route path="/about" element={<AppAbout />} />
        <Route path="/blog" element={<AppBlog />} />
        <Route path="/blog/:slug" element={<AppBlogPost />} />
      </Routes>
      <Analytics />
    </BrowserRouter>
  </HelmetProvider>
)

if (import.meta.env.DEV) {
  import('./dev/commentLayer').then((m) => m.mountCommentLayer())
}
