export default function SignupForm() {
  return (
    <form className="w-full max-w-md space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700">Full Name</label>
        <input
          type="text"
          className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-md"
          placeholder="Jane Doe"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700">Email</label>
        <input
          type="email"
          className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-md"
          placeholder="name@example.com"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700">Password</label>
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
        Sign Up
      </button>
    </form>
  )
}
