export default function PageContainer({ children }) {
  return (
    <div className="min-h-screen w-full bg-slate-50 dark:bg-[#140C11] text-slate-900 dark:text-[#FCE7F0] flex flex-col font-sans antialiased transition-colors">
      {children}
    </div>
  )
}

