'use client';

import { useMemo, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useThree, useFrame } from '@react-three/fiber';
import { useTexture, useGLTF, Text, SpotLight } from '@react-three/drei';
import congresses from '@/data/congresses.json';
import { useMuseumStore } from '@/store/useMuseumStore';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';

// Init RectAreaLight to prevent "undefined rectAreaLight" WebGL crashes
RectAreaLightUniformsLib.init();

function GalleryImage({ url }) {
  const texture = useTexture(url);
  
  return (
    <mesh position={[0, 0, 0.057]} renderOrder={1}>
      <planeGeometry args={[2.55, 1.65]} />
      <meshStandardMaterial 
        map={texture} 
        emissive={texture} 
        emissiveIntensity={0.05} 
        polygonOffset 
        polygonOffsetFactor={-1.0}
        polygonOffsetUnits={-1.0}
      />
    </mesh>
  );
}

function CongressFrame({ data, index, isLeftOverride, localIndex, roomLength }) {
  const setActiveCongressId = useMuseumStore((state) => state.setActiveCongressId);
  
  // Refs cho đèn và điểm mục tiêu để giải quyết lỗi Spotlight target trong React Three Fiber
  const spot1Ref = useRef();
  const target1Ref = useRef();

  useFrame(() => {
    if (spot1Ref.current && target1Ref.current) spot1Ref.current.target = target1Ref.current;
  });
  
  // Chuyển sang layout phân mảng: Ưu tiên dùng override nếu có
  const isLeft = isLeftOverride !== undefined ? isLeftOverride : (index % 2 === 0);
  const x = isLeft ? -3.85 : 3.85;
  
  // Sắp xếp tịnh tiến dần về phía cuối dựa trên localIndex (thay vì index tổng)
  const spacing = 5.5;
  const startZ = -4.0;
  const useIndex = localIndex !== undefined ? localIndex : index;
  const z = startZ - (useIndex * spacing);
  
  const rotationY = isLeft ? Math.PI / 2 : -Math.PI / 2;
  const { scene } = useGLTF('/models/fancy_picture_frame_01_4k.gltf/fancy_picture_frame_01_4k.gltf');
  const frameScene = useMemo(() => {
    const cloned = scene.clone();
    cloned.traverse((child) => {
      // Ẩn mặt phẳng "Canvas" mặc định của model 3D một cách CẨN THẬN để tránh nháy đen
      // Chỉ ẩn khi tên khớp chính xác, tránh ẩn nhầm toàn bộ khung tranh
      const partName = child.name.toLowerCase();
      if (child.isMesh && (partName === 'canvas' || partName === 'picture' || partName === 'photo')) {
        child.visible = false;
      }
      
      if (child.isMesh && child.material) {
        child.material = child.material.clone();
        child.material.color = new THREE.Color("#4a3b2c"); // Darker, earthier brown
      }
    });
    return cloned;
  }, [scene]);

  return (
    <group position={[x, 1.8, z]} rotation={[0, rotationY, 0]}>
      {/* 1 Đèn Spotlight chiếu từ trên xuống — ánh sáng dịu nhẹ để không chói màu tranh */}
      <spotLight 
        ref={spot1Ref}
        position={[0, 3.5, 0.8]} 
        angle={0.55} 
        penumbra={0.7} 
        intensity={25} 
        color="#FFF5E6" 
        distance={8}
        decay={1.2}
      />
      <object3D ref={target1Ref} position={[0, -0.5, 0]} />
      
      {/* Khung tranh 3D xịn mới thêm vào */}
      <primitive 
        object={frameScene} 
        position={[0, 0, 0]} // Vị trí tâm của group
        scale={[4.6, 4.4, 2.0]} // Thu nhỏ khung tranh X/Y lại để ôm sát viền của các bức ảnh hơn
        onClick={() => setActiveCongressId(data.id)} 
        cursor="pointer"
        frustumCulled={false}
      />
      
      {/* Phông nền vô hình bắt sự kiện nhấp chuột lót ở sau (phòng hờ primitive bắt click bị hở rỗng) */}
      <mesh onClick={() => setActiveCongressId(data.id)} cursor="pointer" position={[0, 0, 0.01]} visible={false}>
        <boxGeometry args={[3.2, 2.3, 0.2]} />
        <meshBasicMaterial color="red" />
      </mesh>
      
      {/* Nền ảnh thật sự — Gắn lên trên khung tranh thay vì bị chìm */}
      {data.artifacts && data.artifacts[0]?.imageAsset ? (
        // Nâng Z nhẹ lên 0.057 để đè lên bức tranh mặc định của model 3D (nếu có)
        <GalleryImage url={data.artifacts[0].imageAsset} />
      ) : (
        <mesh position={[0, 0, 0.04]}>
          <planeGeometry args={[2.55, 1.95]} />
          <meshStandardMaterial color="#f8f9fa" />
        </mesh>
      )}

      {/* Tấm bảng biển tên của bức tranh gắn phía trên khung gỗ */}
      <group position={[0, 1.45, 0.05]}>
        {/* Khối đế bằng gỗ sồi sậm màu cổ điển */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[2.4, 0.35, 0.02]} />
          <meshStandardMaterial color="#1a0d06" roughness={0.9} />
        </mesh>
        
        {/* Khung viền mạ vàng / đồng thau (Gold Trim) */}
        <mesh position={[0, 0, 0.015]}>
          <boxGeometry args={[2.28, 0.28, 0.01]} />
          <meshStandardMaterial color="#c49b47" metalness={0.9} roughness={0.2} />
        </mesh>

        {/* Bề mặt biển tên kim loại đen xước làm nền */}
        <mesh position={[0, 0, 0.02]}>
          <boxGeometry args={[2.24, 0.24, 0.01]} />
          <meshStandardMaterial color="#111111" metalness={0.6} roughness={0.7} />
        </mesh>

        <Text
          position={[0, 0, 0.026]}
          fontSize={data.name && data.name.length > 25 ? 0.09 : 0.11}
          maxWidth={2.1}
          textAlign="center"
          anchorX="center"
          anchorY="middle"
          letterSpacing={0.05}
          outlineWidth={0.003}
          outlineColor="#000000"
        >
          <meshBasicMaterial color="#FFD700" />
          {data.name ? data.name.toUpperCase() : "CHƯA CÓ DỮ LIỆU"}
        </Text>
      </group>

      {/* Bảng thông tin nhỏ màu trắng nằm bên phải bức tranh chứa thông tin Tên, Ngày tháng và Địa điểm */}
      <group position={[2.5, -0.3, 0.01]}>
        {/* Lớp đổ bóng (Shade/Shadow) đệm phía sau - Tạo hiệu ứng chiều sâu 3D mềm mại và gọn gàng hơn */}
        <mesh position={[0.02, -0.12, -0.01]}>
          <boxGeometry args={[1.1, 0.7, 0.01]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.1} />
        </mesh>

        {/* Tấm bảng trắng Acrylic mỏng - Được nới dài để chứa trọn bộ 3 thông tin chính */}
        <mesh position={[0, -0.05, 0]}>
          <boxGeometry args={[1.1, 0.85, 0.01]} />
          <meshStandardMaterial color="#ffffff" roughness={1.0} />
        </mesh>

        {/* Tiêu đề Tên Đại hội */}
        <Text
          position={[-0.5, 0.32, 0.01]}
          fontSize={0.055}
          color="#4e2c14"
          fontStyle="italic"
          fontWeight="bold"
          maxWidth={1.0}
          lineHeight={1.0}
          textAlign="left"
          anchorX="left"
          anchorY="middle"
        >
          Tổ chức
        </Text>

        {/* Nội dung Tổ chức */}
        <Text
          position={[-0.5, 0.24, 0.01]}
          fontSize={0.045}
          color="#800000"
          fontWeight="bold"
          maxWidth={1.0}
          lineHeight={1.0}
          textAlign="left"
          anchorX="left"
          anchorY="middle"
        >
          {data.organization || "CHƯA CẬP NHẬT"}
        </Text>

        {/* Tiêu đề Thời gian */}
        <Text
          position={[-0.5, 0.12, 0.01]}
          fontSize={0.05}
          color="#4e2c14"
          fontStyle="italic"
          fontWeight="bold"
          maxWidth={1.0}
          lineHeight={1.0}
          textAlign="left"
          anchorX="left"
          anchorY="middle"
        >
          Thời gian diễn ra
        </Text>

        {/* Nội dung Thời gian */}
        <Text
          position={[-0.5, 0.04, 0.01]}
          fontSize={0.045}
          color="#111111"
          maxWidth={1.0}
          lineHeight={1.0}
          textAlign="left"
          anchorX="left"
          anchorY="middle"
        >
          {data.time || "Đang cập nhật"}
        </Text>

        {/* Tiêu đề Địa điểm */}
        <Text
          position={[-0.5, -0.09, 0.01]}
          fontSize={0.05}
          color="#4e2c14"
          fontStyle="italic"
          fontWeight="bold"
          maxWidth={1.0}
          lineHeight={1.0}
          textAlign="left"
          anchorX="left"
          anchorY="middle"
        >
          Địa điểm tổ chức
        </Text>

        {/* Nội dung Địa điểm */}
        <Text
          position={[-0.5, -0.17, 0.01]}
          fontSize={0.045}
          color="#111111"
          maxWidth={1.0}
          lineHeight={1.1} 
          textAlign="left"
          anchorX="left"
          anchorY="top"
        >
          {data.location || "Đang cập nhật"}
        </Text>
      </group>
    </group>
  );
}

function RoomWall({ position, args, baseMaterial, isActive, repeatX, repeatY, defaultColor="#F4D03F", tintColor, emissiveIntensity = 0 }) {
  const mat = useMemo(() => {
    if (isActive && baseMaterial) {
      const cloned = baseMaterial.clone();
      if (tintColor) {
        cloned.color.set(tintColor);
        // Tùy chỉnh emissive để thay đổi độ phản quang sáng của tường mà không làm hỏng texture
        if (tintColor === "#ffffff") {
          cloned.emissive = new THREE.Color(0xffffff);
          cloned.emissiveIntensity = emissiveIntensity;
        } else {
          cloned.emissive = new THREE.Color(tintColor);
          cloned.emissiveIntensity = emissiveIntensity > 0 ? emissiveIntensity : 0.1;
        }
      }
      ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap'].forEach(prop => {
        if (cloned[prop]) {
          cloned[prop] = cloned[prop].clone();
          cloned[prop].wrapS = cloned[prop].wrapT = THREE.RepeatWrapping;
          cloned[prop].repeat.set(repeatX, repeatY);
          cloned[prop].needsUpdate = true;
        }
      });
      return cloned;
    }
    return null;
  }, [isActive, baseMaterial, repeatX, repeatY, tintColor, emissiveIntensity]);

  return (
    <mesh position={position} receiveShadow>
      <boxGeometry args={args} />
      {mat ? (
        <primitive object={mat} attach="material" />
      ) : (
        <meshStandardMaterial color={defaultColor} roughness={0.8} attach="material" />
      )}
    </mesh>
  );
}

function RoomPlane({ rotation, position, args, baseMaterial, isActive, repeatX, repeatY, defaultColor="#2d1a11", tintColor, emissiveColor, emissiveIntensity = 0 }) {
  const mat = useMemo(() => {
    if (isActive && baseMaterial) {
      const cloned = baseMaterial.clone();
      if (tintColor) cloned.color.set(tintColor);
      // Phát sáng tự thân thông qua chính texture diffuse — giữ đúng hoa văn gỗ, không bị trắng xóa
      if (emissiveIntensity > 0 && cloned.map) {
        cloned.emissiveMap = cloned.map;
        cloned.emissive = new THREE.Color("#ffffff");
        cloned.emissiveIntensity = emissiveIntensity;
      }
      ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap'].forEach(prop => {
        if (cloned[prop]) {
          cloned[prop] = cloned[prop].clone();
          cloned[prop].wrapS = cloned[prop].wrapT = THREE.RepeatWrapping;
          cloned[prop].repeat.set(repeatX, repeatY);
          cloned[prop].needsUpdate = true;
        }
      });
      return cloned;
    }
    return null;
  }, [isActive, baseMaterial, repeatX, repeatY]);

  return (
    <mesh rotation={rotation} position={position} receiveShadow>
      <planeGeometry args={args} />
      {mat ? (
        <primitive object={mat} attach="material" />
      ) : (
        <meshStandardMaterial color={defaultColor} roughness={0.8} attach="material" />
      )}
    </mesh>
  );
}

function WoodTrim({ position, args, material }) {
  // Clone material để add texture gỗ hoặc fallback màu nâu sậm
  const mat = useMemo(() => {
    if (material) {
      const cloned = material.clone();
      cloned.color.set("#c9a06c"); // Nâu gỗ sáng ấm
      cloned.roughness = 0.7; // Matte — ít phản quang
      cloned.metalness = 0.0; // Không kim loại
      return cloned;
    }
    return null;
  }, [material]);

  return (
    <mesh position={position} receiveShadow>
      <boxGeometry args={args} />
      {mat ? (
        <primitive object={mat} attach="material" />
      ) : (
        <meshStandardMaterial color="#3d2314" roughness={0.8} attach="material" />
      )}
    </mesh>
  );
}

function SpotLightFixture({ position, rotation }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh>
        <boxGeometry args={[0.05, 0.6, 0.05]} />
        <meshStandardMaterial color="#111111" />
      </mesh>
      <mesh position={[0, -0.3, 0]} rotation={[Math.PI / 4, 0, 0]}>
        <cylinderGeometry args={[0.08, 0.1, 0.25]} />
        <meshStandardMaterial color="#222222" />
        <mesh position={[0, -0.13, 0]}>
          <circleGeometry args={[0.07, 16]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </mesh>
    </group>
  );
}

export default function GalleryRoom() {
  const activeRoomIndex = useMuseumStore((state) => state.activeRoomIndex);
  const setIsRoomLoading = useMuseumStore((state) => state.setIsRoomLoading);
  const markRoomAsVisited = useMuseumStore((state) => state.markRoomAsVisited);
  const { camera } = useThree();
 
  // Báo hiệu hệ thống rằng GalleryRoom (và tất cả texture con của nó) đã tải xong
  useEffect(() => {
    setIsRoomLoading(false);
    markRoomAsVisited(activeRoomIndex); // Ghi nhớ phòng này đã được tải (Memorize Pattern)
  }, [activeRoomIndex, setIsRoomLoading, markRoomAsVisited]);

  // Use reference of models that are loaded at root level

  const roomDataDict = useMemo(() => [
    { title: "Gian 1: Kháng chiến & Thống nhất", subtitle: "Đại hội I, II, III, IV", data: congresses.slice(0, 4) },
    { title: "Gian 2: Thời kỳ Đổi mới & Hội nhập", subtitle: "Đại hội V, VI, VII, VIII, IX, X", data: congresses.slice(4, 10) },
    { title: "Gian 3: Công nghiệp hóa & Kỷ nguyên vươn mình", subtitle: "Đại hội XI, XII, XIII, XIV", data: congresses.slice(10, 14) }
  ], []);

  const currentRoom = roomDataDict[activeRoomIndex || 0];
  const itemCount = currentRoom.data.length;
  const zSpacing = 5.5; // Tăng khoảng cách để tránh đè lên bảng thông tin (White Board) của tranh trước
  // Layout phân mảng 2 bên: n nửa đầu bên trái, n nửa sau bên phải -> Chiều dài phòng giảm đi 1 nửa
  const halfPoint = Math.ceil(itemCount / 2);
  // Tính toán chiều dài phòng gọn gàng hơn: Khoảng cách giữa các tranh + 8.5m đệm (4m đầu, 4.5m cuối)
  const roomLength = (Math.max(0, halfPoint - 1) * zSpacing) + 8.5; 

  // Tải 3 Textures chính cho phần còn lại (Gian 3, 4)
  const { materials: floorMatDataDefault } = useGLTF('/textures/painted_plaster_wall_4k.gltf/painted_plaster_wall_4k.gltf');
  const floorMatDefault = floorMatDataDefault ? Object.values(floorMatDataDefault)[0] : null;

  const { materials: wallMatData1 } = useGLTF('/textures/yellow_plaster_4k.gltf/yellow_plaster_4k.gltf');
  const wallMat1 = wallMatData1 ? Object.values(wallMatData1)[0] : null;

  // // Tải Textures mới cho riêng Gian 2
  // const { materials: floorMatData2 } = useGLTF('/textures/old_linoleum_flooring_01_4k.gltf/old_linoleum_flooring_01_4k.gltf');
  // const floorMat2 = floorMatData2 ? Object.values(floorMatData2)[0] : null;

  const { materials: wallMatData2 } = useGLTF('/textures/plastered_wall_4k.gltf/plastered_wall_4k.gltf');
  const wallMat2 = wallMatData2 ? Object.values(wallMatData2)[0] : null;
  
  // Tải Texture sàn nhà nâu cho Gian 1
  const { materials: floorMatDataGian1 } = useGLTF('/textures/brown_floor_tiles_4k.gltf/brown_floor_tiles_4k.gltf');
  const floorMatGian1 = floorMatDataGian1 ? Object.values(floorMatDataGian1)[0] : null;

  // Tải Texture sàn mosaic cho Gian 3
  const { materials: floorMatDataGian3 } = useGLTF('/textures/marble_mosaic_tiles_4k.gltf/marble_mosaic_tiles_4k.gltf');
  const floorMatGian3 = floorMatDataGian3 ? Object.values(floorMatDataGian3)[0] : null;

  // Tải Textures tường và sàn cho Gian 4
  const { materials: floorMatDataGian4 } = useGLTF('/textures/granite_tile_4k.gltf/granite_tile_4k.gltf');
  const floorMatGian4 = floorMatDataGian4 ? Object.values(floorMatDataGian4)[0] : null;

  const { materials: wallMatDataGian4 } = useGLTF('/textures/plastered_wall_04_4k.gltf/plastered_wall_04_4k.gltf');
  const wallMatGian4 = wallMatDataGian4 ? Object.values(wallMatDataGian4)[0] : null;

  // Áp dụng texture dựa theo phòng
  const isRoom1 = activeRoomIndex === 0;
  const isRoom3 = activeRoomIndex === 1;
  const isRoom4 = activeRoomIndex === 2;
  
  const floorMaterial = isRoom4 ? floorMatGian4 : (isRoom3 ? floorMatGian3 : (isRoom1 ? floorMatGian1 : floorMatDefault));
  const wallMaterial = isRoom4 ? wallMatGian4 : ((isRoom3) ? wallMat2 : wallMat1); // Gian 4 có tường riêng, gian 2/3 chung tường
  
  // Xóa lớp phủ màu vàng nghệ (b8922e) cho Gian 2, 3, 4 để lộ rõ màu sáng của các mảng tường
  const wallTintColor = (isRoom3 || isRoom4) ? "#ffffff" : "#b8922e";
  // Tăng vùng sáng nhẹ (emissive) cho tường Gian 4 thành 0.1 để giữ độ sáng sạch sẽ nhưng không lấn át tranh
  const wallEmissiveIntensity = isRoom4 ? 0.1 : 0;
  // Loại bỏ tint màu tối (#444444) cho tất cả các Gian có texture tuỳ chỉnh để thấy rõ màu gốc
  const floorTintColor = (isRoom3 || isRoom4) ? "#ffffff" : (isRoom1 ? "#a0a0a0" : "#444444"); 

  const { materials: roofMatData } = useGLTF('/textures/synthetic_wood_4k.gltf/synthetic_wood_4k.gltf');
  // Gian 2, 3 & 4: Trần phẳng thạch cao, bỏ vân gỗ. Gian 4 có trần màu xám đen hiện đại.
  const isPlainRoof = isRoom3 || isRoom4;
  const isDarkRoof = isRoom4;
  const roofMaterial = isPlainRoof ? null : (roofMatData?.synthetic_wood || null);
  const roofTintColor = isDarkRoof ? "#2a2a2a" : (isPlainRoof ? "#ffffff" : "#4e342e");
  const roofDefaultColor = isDarkRoof ? "#1a1a1a" : (isPlainRoof ? "#f4f4f4" : "#c8a96e");
  const roofEmissiveIntensity = isPlainRoof ? 0 : 0.2; // Để trần tối đen, không phát sáng


  // Dịch chuyển camera về cổng chính mỗi khi đổi phòng
  useEffect(() => {
    // Chỉ reset position. Tránh gọi camera.rotation.set() để không bị chỏi với PointerLockControls (gây lỗi camera ngó thẳng lên trần)
    camera.position.set(0, 1.6, -2);
  }, [activeRoomIndex, camera]);

  return (
    <group>
      {/* Sàn nhà: Sử dụng Plaster và kích tông xám sáng để sàn nổi lên khỏi bóng tối */}
      <RoomPlane 
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, -roomLength/2]} 
        args={[8, roomLength]} 
        baseMaterial={floorMaterial} 
        isActive={true} 
        repeatX={4} 
        repeatY={roomLength / 2} 
        defaultColor="#2D231E"
        tintColor={floorTintColor}
      />
      
      {/* Trần nhà: Nâng lên 5.5m tạo không gian thoáng */}
      <RoomPlane 
        rotation={[Math.PI / 2, 0, 0]}
        position={[0, 5.5, -roomLength/2]} 
        args={[8, roomLength]} 
        baseMaterial={roofMaterial} 
        isActive={true} 
        repeatX={4} 
        repeatY={roomLength / 2} 
        defaultColor={roofDefaultColor}
        tintColor={roofTintColor}
        emissiveIntensity={roofEmissiveIntensity}
      />

      {/* Rãnh LED Trần dọc theo 2 bên tường (Phiên bản cực kỳ Hiện đại cho Gian 4) */}
      {isRoom4 && (
        <group position={[0, 5.48, -roomLength / 2]}>
           {/* Dải LED đọc tường trái */}
           <mesh position={[-3.2, 0, 0]}>
             <boxGeometry args={[0.25, 0.05, roomLength - 6]} />
             <meshStandardMaterial emissive="#ffffff" emissiveIntensity={5} color="#ffffff" />
           </mesh>
           {/* Dải LED dọc tường phải */}
           <mesh position={[3.2, 0, 0]}>
             <boxGeometry args={[0.25, 0.05, roomLength - 6]} />
             <meshStandardMaterial emissive="#ffffff" emissiveIntensity={5} color="#ffffff" />
           </mesh>
           
           {/* Thay thế quét cả phòng bằng các PointLights dải rác siêu thưa để tăng FPS */}
           {Array.from({ length: Math.ceil(roomLength / 12) }).map((_, i) => {
             const zPos = (roomLength / 2) - 6 - (i * 12); // rải đều dọc trần rất thưa
             return (
               <group key={`led-fill-${i}`} position={[0, -0.1, zPos]}>
                 <pointLight intensity={2.0} color="#f0f8ff" distance={20} decay={2} position={[0, -1, 0]} />
               </group>
             );
           })}
        </group>
      )}

      
      {/* Các bức tường: yellow_plaster_4k — nâng chiều cao lên 5.5m */}
      <RoomWall 
        position={[-4, 2.75, -roomLength/2]} 
        args={[0.2, 5.5, roomLength]} 
        baseMaterial={wallMaterial} 
        isActive={true} 
        repeatX={roomLength / 2} 
        repeatY={2.75} 
        tintColor={wallTintColor}
        emissiveIntensity={wallEmissiveIntensity}
      />
      
      <RoomWall 
        position={[4, 2.75, -roomLength/2]} 
        args={[0.2, 5.5, roomLength]} 
        baseMaterial={wallMaterial} 
        isActive={true} 
        repeatX={roomLength / 2} 
        repeatY={2.75} 
        tintColor={wallTintColor}
        emissiveIntensity={wallEmissiveIntensity}
      />

      <RoomWall 
        position={[0, 2.75, 0]} 
        args={[8, 5.5, 0.2]} 
        baseMaterial={wallMaterial} 
        isActive={true} 
        repeatX={4} 
        repeatY={2.75} 
        tintColor={wallTintColor}
        emissiveIntensity={wallEmissiveIntensity}
      />

      <RoomWall 
        position={[0, 2.75, -roomLength]} 
        args={[8, 5.5, 0.2]} 
        baseMaterial={wallMaterial} 
        isActive={true} 
        repeatX={4} 
        repeatY={2.75} 
        tintColor={wallTintColor}
        emissiveIntensity={wallEmissiveIntensity}
      />

      {/* Khung Phào Gỗ (Wood Trims) - Bây giờ tại chiều cao 5.5m */}
      <WoodTrim position={[-3.85, 0.075, -roomLength/2]} args={[0.1, 0.15, roomLength]} material={roofMaterial} />
      <WoodTrim position={[3.85, 0.075, -roomLength/2]} args={[0.1, 0.15, roomLength]} material={roofMaterial} />
      <WoodTrim position={[-3.85, 5.425, -roomLength/2]} args={[0.1, 0.15, roomLength]} material={roofMaterial} />
      <WoodTrim position={[3.85, 5.425, -roomLength/2]} args={[0.1, 0.15, roomLength]} material={roofMaterial} />
      
      <WoodTrim position={[0, 0.075, -0.15]} args={[8, 0.15, 0.1]} material={roofMaterial} />
      <WoodTrim position={[0, 0.075, -roomLength + 0.15]} args={[8, 0.15, 0.1]} material={roofMaterial} />
      <WoodTrim position={[0, 5.425, -0.15]} args={[8, 0.15, 0.1]} material={roofMaterial} />
      <WoodTrim position={[0, 5.425, -roomLength + 0.15]} args={[8, 0.15, 0.1]} material={roofMaterial} />
      
      {/* Khe tối dọc 4 góc phòng — chỉ le lói ánh sáng rất nhẹ */}
      {[
        [-3.92, -0.08],
        [3.92, -0.08],
        [-3.92, -roomLength + 0.08],
        [3.92, -roomLength + 0.08]
      ].map(([cx, cz], i) => (
        <mesh key={`corner-gap-${i}`} position={[cx, 2.75, cz]}>
          <boxGeometry args={[0.03, 5.5, 0.03]} />
          <meshStandardMaterial 
            color="#0a0500"
            emissive="#8b7355"
            emissiveIntensity={0.12}
            roughness={1}
          />
        </mesh>
      ))}

      {/* Dựng tranh các kỳ Đại hội: Layout chữ U - Nửa đầu đi tới (Trái), Nửa sau đi giật lùi (Phải) */}
      {currentRoom.data.map((item, index) => {
        const halfPoint = Math.ceil(itemCount / 2);
        const isLeft = index < halfPoint;
        
        // Logic chữ U: 
        // - Bên trái: đi từ 0 -> halfPoint-1 (Tiến dần vào trong)
        // - Bên phải: đi dật lùi từ cuối danh sách về đầu (Tạo thành vòng lặp chữ U)
        const localIndex = isLeft ? index : (halfPoint - 1) - (index - halfPoint);
        
        const spacing = 5.5;
        const z = -4.0 - (localIndex * spacing);

        return (
          <group key={item.id}>
            {/* Thanh treo đèn trên trần */}
            <mesh position={[isLeft ? -2.5 : 2.5, 5.45, z]}>
              <boxGeometry args={[0.04, 0.04, 1.2]} />
              <meshStandardMaterial color="#000000" />
            </mesh>
            {/* Đèn fixture duy nhất chiếu ngay chính giữa tranh */}
            <SpotLightFixture position={[isLeft ? -2.5 : 2.5, 5.2, z]} rotation={[0, isLeft ? -Math.PI/2 : Math.PI/2, 0]} />
            
            {/* Truyền isLeft và localIndex vào để CongressFrame dựng đúng vị trí */}
            <CongressFrame data={item} index={index} isLeftOverride={isLeft} localIndex={localIndex} roomLength={roomLength} />
          </group>
        );
      })}
    </group>
  );
}

useGLTF.preload('/textures/painted_plaster_wall_4k.gltf/painted_plaster_wall_4k.gltf');
useGLTF.preload('/textures/yellow_plaster_4k.gltf/yellow_plaster_4k.gltf');
useGLTF.preload('/textures/synthetic_wood_4k.gltf/synthetic_wood_4k.gltf');
useGLTF.preload('/textures/old_linoleum_flooring_01_4k.gltf/old_linoleum_flooring_01_4k.gltf');
useGLTF.preload('/textures/plastered_wall_4k.gltf/plastered_wall_4k.gltf');
useGLTF.preload('/textures/brown_floor_tiles_4k.gltf/brown_floor_tiles_4k.gltf');
useGLTF.preload('/textures/marble_mosaic_tiles_4k.gltf/marble_mosaic_tiles_4k.gltf');
useGLTF.preload('/textures/granite_tile_4k.gltf/granite_tile_4k.gltf');
useGLTF.preload('/textures/plastered_wall_04_4k.gltf/plastered_wall_04_4k.gltf');
useGLTF.preload('/models/fancy_picture_frame_01_4k.gltf/fancy_picture_frame_01_4k.gltf');
