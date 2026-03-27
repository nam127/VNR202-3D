'use client';

import { Suspense, useRef, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, PointerLockControls } from '@react-three/drei';

import GalleryRoom from './GalleryRoom';
import PlayerController from './PlayerController';

import { useMuseumStore } from '@/store/useMuseumStore';

function ControlUnlocker({ controlsRef }) {
  const activeCongressId = useMuseumStore((state) => state.activeCongressId);
  
  useEffect(() => {
    if (activeCongressId && controlsRef.current) {
      controlsRef.current.unlock();
    }
  }, [activeCongressId, controlsRef]);
  
  return null;
}

export default function Scene() {
  const controlsRef = useRef();
  return (
    <Canvas shadows camera={{ position: [0, 1.6, -2], fov: 60 }}>
      {/* Màu môi trường 3D cơ sở tối đen hơn */}
      <color attach="background" args={["#0a0a0a"]} />
      {/* Sương mù (fog) để làm mịn xa gần và giúp hiệu ứng tia sáng God rays nổi bật */}
      <fog attach="fog" args={["#0a0a0a", 5, 25]} />
      
      {/* Ánh sáng nền: Hổ phách trầm — tối hơn, bí mật hơn, tôn vinh ánh sáng từ các bức tranh */}
      <ambientLight intensity={0.3} color="#443322" />
      {/* Ánh sáng hướng: Vàng nâu mờ ảo — đổ bóng nhẹ */}
      <directionalLight 
        position={[10, 15, 10]} 
        intensity={0.5} 
        castShadow 
        color="#8b5a2b" 
        shadow-bias={-0.001}
      />
      
      {/* Môi trường hoàng hôn (sunset/warm) tạo cảm giác bảo tàng cổ điển */}
      <Suspense fallback={null}>
        {/* Environment preset="night" sẽ giúp không gian tối hơn nhưng vẫn có phản chiếu đẹp */}
        <Environment preset="night" />
        <GalleryRoom />
      </Suspense>
      {/* Góc nhìn First Person cho người duyệt bảo tàng */}
      <PointerLockControls ref={controlsRef} />
      <PlayerController controlsRef={controlsRef} />
      <ControlUnlocker controlsRef={controlsRef} />
    </Canvas>

  );
}
