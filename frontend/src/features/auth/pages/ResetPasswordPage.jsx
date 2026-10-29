import { Link } from 'react-router-dom'

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md p-8 bg-white rounded-xl shadow-sm border border-slate-200">
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Reset Password</h2>
        <p className="text-sm text-slate-500 mb-6">Enter your new password below.</p>
        <form className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700">New Password</label>
            <input
              type="password"
              className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-md"
              placeholder="••••••••"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Confirm Password</label>
            <input
              type="password"
              className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-md"
              placeholder="••••••••"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2 px-4 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 font-medium"
          >
            Update Password
          </button>
        </form>
        <div className="mt-6 text-center text-sm">
          <Link to="/login" className="text-indigo-600 hover:text-indigo-700 font-medium">
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  )
}
