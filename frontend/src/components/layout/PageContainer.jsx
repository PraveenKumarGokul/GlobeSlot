export default function PageContainer({ children }) {
  return (
    <div className="min-h-screen w-full bg-slate-50 text-slate-900 flex flex-col font-sans antialiased selection:bg-blue-100 selection:text-blue-950">
      {children}
    </div>
  )
}
