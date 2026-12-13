import { studioContact } from '../../data/placeholderContent'
import SocialIcons from '../ui/SocialIcons'

export default function SocialInquiry() {
  return (
    <div>
      <p className="text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-[#d7c7a8]">Or inquire on</p>
      <div className="mt-4">
        <SocialIcons size="lg" />
      </div>
      <p className="mt-4 text-sm leading-6 text-[#a5a5a5]">
        Tap a logo to message us on Instagram, WhatsApp, or LinkedIn.
        <br />
        WhatsApp: <span className="text-[#d7c7a8]">{studioContact.phoneDisplay}</span>
      </p>
    </div>
  )
}
