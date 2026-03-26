import { Text } from '@react-three/drei';

export default function Signboard({ position, title, subtitle }) {
  return (
    <group position={position}>
      {/* Khung viền ngoài cùng thẩm mỹ (Gỗ sồi đen dày) */}
      <mesh position={[0, 0, -0.04]} castShadow receiveShadow>
        <boxGeometry args={[6.4, 1.7, 0.1]} />
        <meshStandardMaterial color="#1a0f0a" roughness={0.7} />
      </mesh>
      
      {/* Khung viền mạ Vàng Đồng (Brass/Gold) bên trong */}
      <mesh position={[0, 0, 0.01]} castShadow receiveShadow>
        <boxGeometry args={[6.1, 1.4, 0.02]} />
        <meshStandardMaterial color="#cca355" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Lớp nền trong cùng màu đen mờ như bọc nhung/nhôm anodize */}
      <mesh position={[0, 0, 0.025]} castShadow receiveShadow>
        <boxGeometry args={[6.0, 1.3, 0.02]} />
        <meshStandardMaterial color="#0f0f0f" metalness={0.3} roughness={0.8} />
      </mesh>
      
      {/* Dòng Title: Tên Gian mang phong cách sang trọng */}
      <Text
        position={[0, 0.25, 0.05]}
        fontSize={0.3}
        color="#F4D03F"
        maxWidth={5.8}
        textAlign="center"
        anchorX="center"
        anchorY="middle"
        letterSpacing={0.05}
        outlineWidth={0.006}
        outlineColor="#000000"
      >
        {title.toUpperCase()}
      </Text>
      
      {/* Dòng Subtitle: Các Đại hội */}
      <Text
        position={[0, -0.25, 0.05]}
        fontSize={0.16}
        color="#ffffff"
        maxWidth={5.8}
        textAlign="center"
        anchorX="center"
        anchorY="middle"
        letterSpacing={0.1}
        opacity={0.85}
      >
        {subtitle}
      </Text>
      
      {/* Thanh treo thép đen vững chãi từ trần nhà */}
      <mesh position={[-2.8, 0.6, -0.02]} castShadow receiveShadow>
        <cylinderGeometry args={[0.02, 0.02, 1.2]} />
        <meshStandardMaterial color="#111" metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh position={[2.8, 0.6, -0.02]} castShadow receiveShadow>
        <cylinderGeometry args={[0.02, 0.02, 1.2]} />
        <meshStandardMaterial color="#111" metalness={0.8} roughness={0.2} />
      </mesh>
    </group>
  );
}
