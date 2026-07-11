import { lazy } from 'react'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import Layout from './components/layout/Layout.jsx'
import Home from './pages/Home.jsx'

// Home loads eagerly (it's the landing page); the rest are split into their own
// chunks so first paint on mobile stays light.
const Concierge = lazy(() => import('./pages/Concierge.jsx'))
const Browse = lazy(() => import('./pages/Browse.jsx'))
const ListingPage = lazy(() => import('./pages/ListingPage.jsx'))
const Culture = lazy(() => import('./pages/Culture.jsx'))
const Admin = lazy(() => import('./pages/Admin.jsx'))
const NotFound = lazy(() => import('./pages/NotFound.jsx'))

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/concierge', element: <Concierge /> },
      { path: '/browse', element: <Browse /> },
      { path: '/home/:id', element: <ListingPage /> },
      { path: '/culture', element: <Culture /> },
      { path: '/admin', element: <Admin /> },
      { path: '*', element: <NotFound /> },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
