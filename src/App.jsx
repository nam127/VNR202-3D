import TimelineHUD from '@/components/ui/TimelineHUD'
import InfoModal from '@/components/ui/InfoModal'
import Loader from '@/components/ui/Loader'
import Scene from '@/components/canvas/Scene'
import RoomPopup from '@/components/ui/RoomPopup'

export default function App() {
  return (
    <main className="w-full h-screen relative overflow-hidden">
      <TimelineHUD />
      <InfoModal />
      <Loader />
      <RoomPopup />
      <div className="absolute inset-0 z-0">
        <Scene />
      </div>
    </main>
  )
}
