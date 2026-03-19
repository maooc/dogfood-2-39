import { Outlet, Link } from 'react-router-dom'
import { PenTool } from 'lucide-react'

export function AuthLayout() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <Link to="/" className="inline-flex items-center gap-2">
            <PenTool className="w-10 h-10 text-primary-600" />
            <span className="text-2xl font-bold text-gray-900">博客CMS</span>
          </Link>
        </div>
        <Outlet />
      </div>
    </div>
  )
}
