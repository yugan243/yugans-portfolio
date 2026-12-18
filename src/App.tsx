import Hero from './components/Hero'

export default function App() {
  return (
    <>
      <div className="backdrop" aria-hidden>
        <span className="blob b1" />
        <span className="blob b2" />
        <span className="blob b3" />
        <span className="blob b4" />
      </div>
      <main>
        <Hero />
      </main>
    </>
  )
}
