"use client";
import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export default function ThreeCanvas() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mountNode = mountRef.current;
    if (!mountNode) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0a0a0a');
    scene.fog = new THREE.FogExp2('#0a0a0a', 0.01);

    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 2.5, 9);
    camera.lookAt(0, 1.3, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mountNode.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0x404040, 0.18);
    scene.add(ambient);
    
    const keyLight = new THREE.PointLight(0xcccccc, 1.2, 22);
    keyLight.position.set(2, 4, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    scene.add(keyLight);
    
    const fillLight = new THREE.PointLight(0x888888, 0.45);
    fillLight.position.set(-3, 1.5, 4);
    scene.add(fillLight);
    
    const backLight = new THREE.PointLight(0x666666, 0.25);
    backLight.position.set(0, 1.5, -5);
    scene.add(backLight);
    
    const rimLight = new THREE.PointLight(0xaaaaaa, 0.3);
    rimLight.position.set(3, 2, -3);
    scene.add(rimLight);

    const drumGroup = new THREE.Group();
    
    const drumMat = new THREE.MeshStandardMaterial({ 
        color: 0x353535, 
        roughness: 0.6, 
        metalness: 0.3,
        emissive: new THREE.Color(0x111111),
        emissiveIntensity: 0.1
    });
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 3.0, 64), drumMat);
    drum.position.y = 1.4;
    drum.receiveShadow = true;
    drum.castShadow = true;
    drumGroup.add(drum);
    
    const ringMat = new THREE.MeshStandardMaterial({ 
        color: 0x808080, 
        roughness: 0.3, 
        metalness: 0.75,
        emissive: new THREE.Color(0x1a1a1a),
        emissiveIntensity: 0.08
    });
    const topRing = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.06, 16, 80), ringMat);
    topRing.position.y = 2.85;
    topRing.rotation.x = Math.PI / 2;
    topRing.castShadow = true;
    topRing.receiveShadow = true;
    drumGroup.add(topRing);
    
    const bottomRing = topRing.clone();
    bottomRing.position.y = -0.05;
    drumGroup.add(bottomRing);
    
    const midRing = topRing.clone();
    midRing.position.y = 1.4;
    midRing.scale.set(1.02, 1.02, 1.02);
    drumGroup.add(midRing);
    
    const paperMat = new THREE.MeshStandardMaterial({ 
        color: 0xc0c0c0, 
        roughness: 0.88,
        emissive: new THREE.Color(0x2a2a2a),
        emissiveIntensity: 0.05
    });
    const paper = new THREE.Mesh(new THREE.CylinderGeometry(2.42, 2.42, 2.85, 64), paperMat);
    paper.position.y = 1.4;
    paper.receiveShadow = true;
    paper.castShadow = true;
    drumGroup.add(paper);
    
    const anomalyPoints = [];
    for (let i = 0; i < 55; i++) {
        const angle = (i / 55) * Math.PI * 1.8;
        const r = 2.45;
        const y = 0.7 + Math.sin(i * 3.5) * 0.45 + Math.cos(i * 2) * 0.25 + (i / 55) * 1.3;
        anomalyPoints.push(new THREE.Vector3(
            Math.sin(angle) * r,
            y,
            Math.cos(angle) * r
        ));
    }
    const anomalyGeo = new THREE.BufferGeometry().setFromPoints(anomalyPoints);
    const anomalyMat = new THREE.LineBasicMaterial({ color: 0xbbbbbb });
    const anomalyLine = new THREE.Line(anomalyGeo, anomalyMat);
    drumGroup.add(anomalyLine);
    
    const anomalyPoints2 = [];
    for (let i = 0; i < 40; i++) {
        const angle = (i / 40) * Math.PI * 1.3 + 2.2;
        const r = 2.43;
        const y = 1.5 + Math.sin(i * 5) * 0.28;
        anomalyPoints2.push(new THREE.Vector3(
            Math.sin(angle) * r,
            y,
            Math.cos(angle) * r
        ));
    }
    const anomalyGeo2 = new THREE.BufferGeometry().setFromPoints(anomalyPoints2);
    const anomalyMat2 = new THREE.LineBasicMaterial({ color: 0x999999 });
    const anomalyLine2 = new THREE.Line(anomalyGeo2, anomalyMat2);
    drumGroup.add(anomalyLine2);
    
    scene.add(drumGroup);

    const armMat = new THREE.MeshStandardMaterial({ 
        color: 0x606060, 
        roughness: 0.35, 
        metalness: 0.65 
    });
    
    const armBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.65, 8), armMat);
    armBase.position.set(3.1, 0.8, 0.9);
    armBase.castShadow = true;
    armBase.receiveShadow = true;
    scene.add(armBase);
    
    const armBar = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.06, 0.12), armMat);
    armBar.position.set(1.55, 1.5, 0.9);
    armBar.rotation.z = 0.05;
    armBar.castShadow = true;
    armBar.receiveShadow = true;
    scene.add(armBar);
    
    const stylusHolder = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.3, 6), armMat);
    stylusHolder.position.set(0.0, 1.35, 0.95);
    stylusHolder.rotation.x = 0.2;
    stylusHolder.castShadow = true;
    scene.add(stylusHolder);
    
    const stylusTip = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.22, 6), new THREE.MeshStandardMaterial({ color: 0x888888, roughness: 0.2, metalness: 0.7 }));
    stylusTip.position.set(0.0, 1.22, 1.03);
    stylusTip.rotation.x = 0.2;
    stylusTip.castShadow = true;
    scene.add(stylusTip);

    const groundGeo = new THREE.CircleGeometry(16, 32);
    const groundMat = new THREE.MeshStandardMaterial({ 
        color: 0x080808, 
        roughness: 0.95, 
        metalness: 0.05,
        side: THREE.DoubleSide 
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.2;
    ground.receiveShadow = true;
    scene.add(ground);
    
    const gridHelper = new THREE.GridHelper(26, 26, 0x3a3a3a, 0x1a1a1a);
    gridHelper.position.y = -0.18;
    scene.add(gridHelper);

    const dustGeo = new THREE.BufferGeometry();
    const dustCount = 300;
    const posArray = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount * 3; i += 3) {
        posArray[i] = (Math.random() - 0.5) * 18;
        posArray[i+1] = Math.random() * 6;
        posArray[i+2] = (Math.random() - 0.5) * 16;
    }
    dustGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    const dustMat = new THREE.PointsMaterial({ 
        color: 0xaaaaaa, 
        size: 0.012, 
        transparent: true, 
        opacity: 0.12 
    });
    const dust = new THREE.Points(dustGeo, dustMat);
    scene.add(dust);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.25;
    controls.maxPolarAngle = Math.PI / 2.3;
    controls.enableDamping = true;
    controls.dampingFactor = 0.04;

    let frameId: number;
    function animate() {
        frameId = requestAnimationFrame(animate);
        controls.update();
        renderer.render(scene, camera);
    }
    animate();

    const handleResize = () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
        window.removeEventListener('resize', handleResize);
        cancelAnimationFrame(frameId);
        renderer.dispose();
        if (mountNode) {
            mountNode.innerHTML = "";
        }
    };
  }, []);

  return <div ref={mountRef} style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", zIndex: 0 }} />;
}
