import Sidebar from '../../components/sidebar/Sidebar'

function Home() {
  return (
    <div className="flex min-h-screen bg-surface font-sans text-ink">
      <Sidebar />

      <main className="flex flex-1 flex-col px-6 pb-12 pt-20 md:px-12 md:pt-12">
        <h1 className="font-heading text-[32px] font-medium leading-[1.3] text-ink">
          Home
        </h1>
        <p className="mt-2 font-body text-[16px] leading-[1.6] text-gray-300">
          Your creative inspiration feed will appear here.
        </p>
      </main>
    </div>
  )
}

export default Home
