import * as THREE from 'three';
import { ThreeElements } from '@react-three/fiber';

declare global {
  namespace JSX {
    interface IntrinsicElements extends ThreeElements {
      group: any;
      mesh: any;
      boxGeometry: any;
      cylinderGeometry: any;
      meshStandardMaterial: any;
      instancedMesh: any;
      ambientLight: any;
      spotLight: any;
      directionalLight: any;
      pointLight: any;
      sphereGeometry: any;
      meshBasicMaterial: any;
    }
  }
}
