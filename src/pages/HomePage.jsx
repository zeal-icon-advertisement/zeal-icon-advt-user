import { useOutletContext } from 'react-router-dom'
import Hero from '../components/home/Hero'
import Services from '../components/home/Services'

export default function HomePage() {
  const { ribbon } = useOutletContext()
  return (
    <>
      <Hero showPhoto={!ribbon} />
      <Services />
    </>
  )
}
