import Image from 'next/image'
import logo from '../../public/images/zero-noise-logo.png'

export default function ZeroNoiseLogo({ className, priority }: { className: string; priority?: boolean }) {
  return <Image src={logo} alt="ZERØNOISE" className={className} priority={priority} />
}
