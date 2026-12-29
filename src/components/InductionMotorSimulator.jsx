import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  AlertTriangle,
  ArrowDownToLine,
  Bug,
  Check,
  ChevronDown,
  Clock3,
  FileText,
  FolderOpen,
  Gauge,
  HelpCircle,
  Maximize2,
  Orbit,
  Pause,
  Play,
  RotateCcw,
  Save,
  Share2,
  Sparkles,
  Square,
  X,
  Zap,
} from 'lucide-react';

const INITIAL_PARAMETERS = {
  template: 'Pump / fan · 4 kW',
  ratedPower: 4,
  ratedVoltage: 400,
  ratedCurrent: 8.2,
  ratedFrequency: 50,
  poles: 4,
  appliedVoltage: 400,
  frequency: 50,
  phaseSequence: 'ABC',
  startingMethod: 'Direct on line (DOL)',
  loadPercent: 65,
  loadType: 'Fan / pump',
  inertiaMultiple: 10,
  loadStep: 0,
};

const LOAD_TYPES = [
  { name: 'No load', description: 'The shaft is free, with only friction and windage losses.' },
  { name: 'Constant torque', description: 'A conveyor or hoist load that requires nearly constant torque.' },
  { name: 'Fan / pump', description: 'Load torque rises approximately with the square of motor speed.' },
  { name: 'Constant power', description: 'A winder or machine-tool load with approximately constant power.' },
  { name: 'Linear (viscous)', description: 'Load torque increases in proportion to motor speed.' },
];

const METRICS = [
  { key: 'rpm', label: 'Rotor speed', unit: 'rpm', color: '#3295EF' },
  { key: 'syncRpm', label: 'Synchronous speed', unit: 'rpm', color: '#70CDB9' },
  { key: 'slip', label: 'Slip', unit: '%', color: '#B69CFF' },
  { key: 'current', label: 'Estimated current', unit: 'A', color: '#F04468' },
  { key: 'motorTorque', label: 'Motor torque', unit: 'N·m', color: '#F6B65B' },
  { key: 'loadTorque', label: 'Load torque', unit: 'N·m', color: '#E58B58' },
  { key: 'outputPower', label: 'Output power', unit: 'kW', color: '#70CDB9' },
  { key: 'efficiency', label: 'Efficiency', unit: '%', color: '#A2D66A' },
  { key: 'powerFactor', label: 'Power factor', unit: 'PF', color: '#B69CFF' },
  { key: 'peakCurrent', label: 'Peak starting current', unit: 'A', color: '#F04468' },
  { key: 'peakMultiplier', label: 'Peak current', unit: '× In', color: '#F6B65B' },
  { key: 'startTime', label: 'Start time (90%)', unit: 's', color: '#70CDB9' },
];

const GRAPH_METRICS = [
  { key: 'rpm', label: 'Rotor speed (rpm)', color: '#3295EF' },
  { key: 'current', label: 'Phase current (A)', color: '#F04468' },
  { key: 'motorTorque', label: 'Motor torque (N·m)', color: '#F6B65B' },
  { key: 'loadTorque', label: 'Load torque (N·m)', color: '#E58B58' },
  { key: 'slip', label: 'Slip (%)', color: '#B69CFF' },
  { key: 'inputPower', label: 'Input power (W)', color: '#70CDB9' },
  { key: 'outputPowerW', label: 'Output power (W)', color: '#A2D66A' },
  { key: 'efficiency', label: 'Efficiency (%)', color: '#E8D36B' },
  { key: 'powerFactor', label: 'Power factor', color: '#8AB8F8' },
];

const TEMPLATES = {
  'Pump / fan · 4 kW': { ratedPower: 4, ratedVoltage: 400, ratedCurrent: 8.2, ratedFrequency: 50, poles: 4 },
  'Conveyor · 7.5 kW': { ratedPower: 7.5, ratedVoltage: 400, ratedCurrent: 15.2, ratedFrequency: 50, poles: 4 },
  'Compressor · 5.5 kW': { ratedPower: 5.5, ratedVoltage: 400, ratedCurrent: 11.2, ratedFrequency: 50, poles: 2 },
};

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const number = (value, fallback = 0) => Number.isFinite(Number(value)) ? Number(value) : fallback;
const formatNumber = (value, digits = 1) => Number.isFinite(value) ? value.toLocaleString('en-IN', { maximumFractionDigits: digits, minimumFractionDigits: digits }) : '—';
const formatClock = (seconds) => `${Math.floor(seconds / 60).toString().padStart(2, '0')}:${Math.floor(seconds % 60).toString().padStart(2, '0')}`;

// An educational Thevenin-style torque-slip approximation. It is intended for
// classroom exploration, not for selecting, protecting or sizing real motors.
function simulateMotor(parameters, duration) {
  const ratedPower = Math.max(0.1, number(parameters.ratedPower, 4));
  const ratedVoltage = Math.max(1, number(parameters.ratedVoltage, 400));
  const ratedCurrent = Math.max(0.1, number(parameters.ratedCurrent, 8.2));
  const ratedFrequency = Math.max(1, number(parameters.ratedFrequency, 50));
  const voltage = Math.max(0, number(parameters.appliedVoltage, ratedVoltage));
  const frequency = Math.max(1, number(parameters.frequency, ratedFrequency));
  const poles = Math.max(2, number(parameters.poles, 4));
  const synchronousRpm = (120 * frequency) / poles;
  const ratedSynchronousRpm = (120 * ratedFrequency) / poles;
  const ratedSlip = 0.04;
  const ratedRpm = ratedSynchronousRpm * (1 - ratedSlip);
  const ratedOmega = (ratedRpm * 2 * Math.PI) / 60;
  const ratedTorque = (ratedPower * 1000) / Math.max(0.1, ratedOmega);
  const breakdownSlip = 0.18;
  const breakdownTorque = ratedTorque * ((ratedSlip ** 2 + breakdownSlip ** 2) / (2 * ratedSlip * breakdownSlip));
  const voltageRatio = voltage / ratedVoltage;
  const frequencyRatio = frequency / ratedFrequency;
  const baseLoad = clamp(number(parameters.loadPercent, 65) / 100, 0, 1.5);
  const dt = 0.05;
  const steps = Math.max(1, Math.ceil(duration / dt));
  const inertia = 0.018 * (1 + clamp(number(parameters.inertiaMultiple, 10), 0, 20));
  const startingMethod = parameters.startingMethod;
  const startTorqueMultiplier = startingMethod === 'Star-delta' ? 1 / 3 : startingMethod === 'Soft starter' ? 0.52 : 1;
  const startCurrentMultiplier = startingMethod === 'Star-delta' ? 3.35 : startingMethod === 'Soft starter' ? 3.5 : 5.8;
  const direction = parameters.phaseSequence === 'ACB' ? -1 : 1;
  const peakCurrent = ratedCurrent * startCurrentMultiplier * voltageRatio;
  let rpm = 0;
  let startTime = null;
  const points = [];

  for (let index = 0; index <= steps; index += 1) {
    const time = index * dt;
    const slip = clamp((synchronousRpm - rpm) / Math.max(1, synchronousRpm), 0.001, 1.2);
    const frequencyTorqueFactor = clamp((ratedFrequency / frequency) ** 2, 0.25, 2.5);
    let torque = breakdownTorque * ((2 * slip * breakdownSlip) / (slip ** 2 + breakdownSlip ** 2));
    torque *= voltageRatio ** 2 * frequencyTorqueFactor;
    let startFactor = 1;
    if (time < 1.5) {
      if (startingMethod === 'Star-delta') startFactor = 1 / 3;
      else if (startingMethod === 'Soft starter') startFactor = 0.52 + 0.48 * (time / 1.5);
    }
    torque *= startFactor;

    const speedRatio = clamp(rpm / Math.max(1, synchronousRpm), 0, 1.05);
    let loadTorque = baseLoad * ratedTorque;
    if (parameters.loadType === 'No load') loadTorque = ratedTorque * 0.025;
    if (parameters.loadType === 'Fan / pump') loadTorque *= speedRatio ** 2;
    if (parameters.loadType === 'Constant power') loadTorque *= 1 / Math.max(0.18, speedRatio);
    if (parameters.loadType === 'Linear (viscous)') loadTorque *= speedRatio;
    if (time >= 10) loadTorque += (number(parameters.loadStep, 0) / 100) * ratedTorque;

    const runningLoadRatio = clamp(loadTorque / Math.max(0.1, ratedTorque), 0, 1.6);
    const pf = clamp(0.08 + 0.78 * Math.sqrt(runningLoadRatio) + 0.08 * slip, 0.05, 0.94);
    const runningCurrent = ratedCurrent * voltageRatio * (0.25 + 0.75 * Math.sqrt(runningLoadRatio)) * Math.sqrt(ratedFrequency / frequency);
    const inrushDecay = Math.exp(-time / (startingMethod === 'Soft starter' ? 0.95 : 0.68));
    const current = Math.max(0, runningCurrent + (peakCurrent - runningCurrent) * inrushDecay + ratedCurrent * Math.max(0, slip - 0.08) * 1.2);
    const omega = (rpm * 2 * Math.PI) / 60;
    const outputPowerW = Math.max(0, loadTorque * omega);
    const inputPower = Math.sqrt(3) * voltage * current * pf;
    const efficiency = inputPower > 0 ? clamp((outputPowerW / inputPower) * 100, 0, 100) : 0;

    if (startTime === null && rpm >= synchronousRpm * 0.9) startTime = time;
    points.push({
      time,
      rpm: rpm * direction,
      rpmMagnitude: rpm,
      syncRpm: synchronousRpm,
      slip: slip * 100,
      current,
      motorTorque: torque,
      loadTorque,
      inputPower,
      outputPowerW,
      outputPower: outputPowerW / 1000,
      efficiency,
      powerFactor: pf,
      peakCurrent,
      peakMultiplier: peakCurrent / Math.max(0.1, ratedCurrent),
      startTime: startTime ?? duration,
    });

    if (index === steps) break;
    const acceleration = (torque - loadTorque) / Math.max(0.01, inertia);
    const nextRpm = rpm + (acceleration * 60 / (2 * Math.PI)) * dt;
    rpm = clamp(nextRpm, 0, synchronousRpm * 0.999);
  }

  return points;
}

const EXPLODED_COMPONENTS = [
  {
    number: 1, key: 'frame', name: 'Frame with cooling fins', group: 'STATOR',
    description: 'The cast-iron or aluminium frame supports the stator assembly. External cooling fins increase the heat-transfer surface area and help remove motor losses.',
  },
  {
    number: 2, key: 'terminal', name: 'Terminal box', group: 'STATOR',
    description: 'The terminal box encloses the motor supply terminals and provides a protected location for the three-phase U, V and W connections.',
  },
  {
    number: 3, key: 'stator', name: 'Stator core (laminated)', group: 'STATOR',
    description: 'The stator core is built from thin insulated steel laminations. The laminations provide a low-reluctance magnetic path while reducing eddy-current losses.',
  },
  {
    number: 4, key: 'windings', name: 'Stator windings U · V · W', group: 'STATOR',
    description: 'Three-phase stator windings are placed in the stator slots. Their phase-displaced currents establish the rotating magnetic field.',
  },
  {
    number: 5, key: 'rotor', name: 'Squirrel-cage rotor', group: 'ROTOR',
    description: 'Aluminium or copper rotor bars are short-circuited by end rings. The rotating stator field induces current in the cage conductors, producing electromagnetic torque.',
  },
  {
    number: 6, key: 'shaft', name: 'Shaft and key', group: 'ROTOR',
    description: 'The steel shaft carries the rotor and transmits mechanical torque to the driven load. The key couples the shaft to a hub or coupling.',
  },
  {
    number: 7, key: 'bearings', name: 'Ball bearing ×2', group: 'ROTOR',
    description: 'The drive-end and non-drive-end bearings support the rotating shaft, maintain alignment and reduce friction during rotation.',
  },
  {
    number: 8, key: 'driveShield', name: 'End shield (drive end)', group: 'END SHIELDS & COOLING',
    description: 'The drive-end end shield closes the motor frame and supports the bearing at the load-coupling end of the shaft.',
  },
  {
    number: 9, key: 'nonDriveShield', name: 'End shield (non-drive end)', group: 'END SHIELDS & COOLING',
    description: 'The non-drive-end end shield supports the opposite bearing and closes the rear side of the motor frame.',
  },
  {
    number: 10, key: 'fan', name: 'Cooling fan', group: 'END SHIELDS & COOLING',
    description: 'The shaft-mounted fan rotates with the motor and forces cooling air over the external frame fins.',
  },
  {
    number: 11, key: 'fanCowl', name: 'Fan cowl', group: 'END SHIELDS & COOLING',
    description: 'The fan cowl guards the cooling fan and helps guide cooling air along the outside of the motor.',
  },
];

function makeMotorScene(canvas, onCanvasStatus, onPartPick) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor('#0B1713', 1);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  if ('outputColorSpace' in renderer) renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0B1713');
  scene.fog = new THREE.Fog('#0B1713', 9, 19);
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  let theta = 0.62;
  let phi = 1.12;
  let radius = 5.2;
  const target = new THREE.Vector3(0, 0, 0);
  const updateCamera = () => {
    phi = clamp(phi, 0.18, Math.PI - 0.18);
    radius = clamp(radius, 1.45, 9.2);
    camera.position.set(
      target.x + radius * Math.sin(phi) * Math.cos(theta),
      target.y + radius * Math.cos(phi),
      target.z + radius * Math.sin(phi) * Math.sin(theta),
    );
    camera.lookAt(target);
  };
  const setCamera = (preset) => {
    theta = preset.theta;
    phi = preset.phi;
    radius = preset.radius;
    target.set(...preset.target);
    updateCamera();
  };
  const cameraPresets = {
    Assembled: { theta: 2.55, phi: 1.18, radius: 5.6, target: [0, 0, 0] },
    // A high three-quarter drive-end camera makes the motor axis run diagonally
    // across the viewer, matching the 45-degree sectional reference.
    Cutaway: { theta: 0.22, phi: 0.75, radius: 5.15, target: [0, 0.05, 0] },
    // The exploded layout is arranged as a two-row engineering assembly.
    Exploded: { theta: Math.PI / 2, phi: 1.28, radius: 6.85, target: [0, 0.20, 0] },
  };
  setCamera(cameraPresets.Assembled);

  scene.add(new THREE.HemisphereLight(0xc8eee1, 0x17231d, 1.7));
  const keyLight = new THREE.DirectionalLight(0xffffff, 3.2);
  keyLight.position.set(3.5, 5, 4);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  scene.add(keyLight);
  const rimLight = new THREE.PointLight(0x58cbb4, 2.4, 10);
  rimLight.position.set(-3, 1.5, -2.2);
  scene.add(rimLight);
  const floor = new THREE.GridHelper(14, 28, 0x304139, 0x1d2c25);
  floor.position.y = -1.18;
  scene.add(floor);

  const root = new THREE.Group();
  scene.add(root);
  const frameGroup = new THREE.Group();
  const cutawayFrameGroup = new THREE.Group();
  const statorGroup = new THREE.Group();
  const windingGroup = new THREE.Group();
  const rotorGroup = new THREE.Group();
  const shaftGroup = new THREE.Group();
  const driveShieldGroup = new THREE.Group();
  const driveBearingGroup = new THREE.Group();
  const nonDriveShieldGroup = new THREE.Group();
  const nonDriveBearingGroup = new THREE.Group();
  const fanGroup = new THREE.Group();
  const fanCoverGroup = new THREE.Group();
  const terminalGroup = new THREE.Group();
  const feetGroup = new THREE.Group();
  const fieldGroup = new THREE.Group();
  const loadGroup = new THREE.Group();
  [
    frameGroup, cutawayFrameGroup, statorGroup, windingGroup, rotorGroup,
    shaftGroup, driveShieldGroup, driveBearingGroup, nonDriveShieldGroup,
    nonDriveBearingGroup, fanGroup, fanCoverGroup, terminalGroup,
    feetGroup, fieldGroup, loadGroup,
  ].forEach((group) => root.add(group));

  const blue = new THREE.MeshStandardMaterial({ color: '#163b73', metalness: 0.68, roughness: 0.31 });
  const blueDark = new THREE.MeshStandardMaterial({ color: '#10264b', metalness: 0.7, roughness: 0.34 });
  const steel = new THREE.MeshStandardMaterial({ color: '#9ba8aa', metalness: 0.82, roughness: 0.27 });
  const darkSteel = new THREE.MeshStandardMaterial({ color: '#45565a', metalness: 0.85, roughness: 0.34 });
  // Three individually identifiable insulated copper phase windings.
  const copperA = new THREE.MeshStandardMaterial({ color: '#d65b43', metalness: 0.78, roughness: 0.22, emissive: '#35100a' });
  const copperB = new THREE.MeshStandardMaterial({ color: '#e5b54b', metalness: 0.76, roughness: 0.23, emissive: '#38270a' });
  const copperC = new THREE.MeshStandardMaterial({ color: '#4d91ce', metalness: 0.76, roughness: 0.23, emissive: '#0c2440' });
  const slotLiner = new THREE.MeshStandardMaterial({ color: '#202a2b', metalness: 0.25, roughness: 0.72 });
  const rotorBarMaterial = new THREE.MeshStandardMaterial({ color: '#a77b53', metalness: 0.86, roughness: 0.25 });
  const laminationEdge = new THREE.MeshStandardMaterial({ color: '#35454b', metalness: 0.88, roughness: 0.3 });
  const rubber = new THREE.MeshStandardMaterial({ color: '#151d20', roughness: 0.78 });
  const fieldMaterial = new THREE.MeshBasicMaterial({ color: '#70cdb9', transparent: true, opacity: 0.46 });
  const redMaterial = new THREE.MeshStandardMaterial({ color: '#e44952', emissive: '#7b101b' });
  const cyanMaterial = new THREE.MeshStandardMaterial({ color: '#3d8de0', emissive: '#0d2f64' });
  const cutawayBlue = new THREE.MeshStandardMaterial({ color: '#1b477f', metalness: 0.74, roughness: 0.3, side: THREE.DoubleSide });
  const cutawayFinBlue = new THREE.MeshStandardMaterial({ color: '#244b78', metalness: 0.72, roughness: 0.3, side: THREE.DoubleSide });

  const addMesh = (group, geometry, material, position, rotation = null, componentKey = '') => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...position);
    if (rotation) mesh.rotation.set(...rotation);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.componentKey = componentKey;
    group.add(mesh);
    return mesh;
  };
  const cylinderX = (group, radiusValue, length, material, x, y = 0, z = 0, componentKey = '') =>
    addMesh(group, new THREE.CylinderGeometry(radiusValue, radiusValue, length, 56, 1), material, [x, y, z], [0, 0, Math.PI / 2], componentKey);
  const partialCylinderX = (group, radiusValue, length, material, x, thetaStart, thetaLength, componentKey = '') =>
    addMesh(group, new THREE.CylinderGeometry(radiusValue, radiusValue, length, 72, 1, true, thetaStart, thetaLength), material, [x, 0, 0], [0, 0, Math.PI / 2], componentKey);
  const torusX = (group, radiusValue, tube, material, x, componentKey = '') =>
    addMesh(group, new THREE.TorusGeometry(radiusValue, tube, 10, 64), material, [x, 0, 0], [0, Math.PI / 2, 0], componentKey);
  const annularRingX = (group, innerRadius, outerRadius, material, x, componentKey = '') =>
    addMesh(group, new THREE.RingGeometry(innerRadius, outerRadius, 72), material, [x, 0, 0], [0, Math.PI / 2, 0], componentKey);
  const radialPoint = (radiusValue, angle) => [radiusValue * Math.cos(angle), radiusValue * Math.sin(angle)];

  // 1. Main motor frame and full circular cooling fins (assembled view).
  cylinderX(frameGroup, 0.72, 1.82, blue, 0, 0, 0, 'frame');
  for (let i = 0; i < 15; i += 1) {
    const x = -0.77 + i * 0.11;
    cylinderX(frameGroup, 0.778, 0.035, blueDark, x, 0, 0, 'frame');
  }
  // End collars, mounting bolts and a small metal rating plate make the outside
  // read more like a manufactured IEC motor rather than a plain cylinder.
  cylinderX(frameGroup, 0.735, 0.07, blueDark, 0.87, 0, 0, 'frame');
  cylinderX(frameGroup, 0.735, 0.07, blueDark, -0.87, 0, 0, 'frame');
  addMesh(frameGroup, new THREE.BoxGeometry(0.48, 0.19, 0.025), steel, [0.02, 0.64, 0.0], [0, 0, 0], 'frame');
  addMesh(frameGroup, new THREE.BoxGeometry(0.43, 0.145, 0.012), blueDark, [0.02, 0.64, 0.021], [0, 0, 0], 'frame');
  for (let i = 0; i < 4; i += 1) {
    addMesh(frameGroup, new THREE.CylinderGeometry(0.018, 0.018, 0.028, 12), steel,
      [-0.17 + i * 0.12, 0.66, 0.055], [Math.PI / 2, 0, 0], 'frame');
  }

  // 1. The cutaway is a real open shell sector. Its missing 120-degree sector
  // is aligned to the oblique drive-end camera, so the copper end turns remain
  // visible instead of being hidden behind a transparent full housing.
  const cutStart = 2.40;
  const cutArc = Math.PI * 2 - 2.08;
  partialCylinderX(cutawayFrameGroup, 0.72, 1.82, cutawayBlue, 0, cutStart, cutArc, 'frame');
  for (let i = 0; i < 15; i += 1) {
    const x = -0.77 + i * 0.11;
    partialCylinderX(cutawayFrameGroup, 0.785, 0.035, cutawayFinBlue, x, cutStart, cutArc, 'frame');
  }
  // Reinforced raw cut edges on both sides of the removed casing sector.
  for (const angle of [cutStart, cutStart + cutArc]) {
    const y = 0.72 * Math.sin(angle);
    const z = 0.72 * Math.cos(angle);
    addMesh(cutawayFrameGroup, new THREE.BoxGeometry(1.84, 0.055, 0.055), steel,
      [0, y, z], [Math.PI / 2 - angle, 0, 0], 'frame');
  }

  // 3. Stator core: a hollow laminated steel barrel, open at both ends.
  // The repeated narrow steel bands and individual teeth create the stacked
  // electrical-steel appearance visible in an actual motor cross-section.
  const outerCoreWall = new THREE.Mesh(
    new THREE.CylinderGeometry(0.575, 0.575, 1.44, 80, 1, true), darkSteel
  );
  outerCoreWall.rotation.z = Math.PI / 2;
  outerCoreWall.castShadow = true;
  outerCoreWall.receiveShadow = true;
  outerCoreWall.userData.componentKey = 'stator';
  statorGroup.add(outerCoreWall);
  const innerCoreWall = new THREE.Mesh(
    new THREE.CylinderGeometry(0.43, 0.43, 1.44, 80, 1, true),
    new THREE.MeshStandardMaterial({ color: '#68787b', metalness: 0.86, roughness: 0.32, side: THREE.DoubleSide })
  );
  innerCoreWall.rotation.z = Math.PI / 2;
  innerCoreWall.castShadow = true;
  innerCoreWall.receiveShadow = true;
  innerCoreWall.userData.componentKey = 'stator';
  statorGroup.add(innerCoreWall);
  annularRingX(statorGroup, 0.43, 0.575, steel, -0.72, 'stator');
  annularRingX(statorGroup, 0.43, 0.575, steel, 0.72, 'stator');
  for (let i = 0; i < 28; i += 1) {
    const x = -0.69 + i * (1.38 / 27);
    torusX(statorGroup, 0.575, 0.0055, laminationEdge, x, 'stator');
  }
  // Thirty-six narrow stator teeth are arranged around the bore. The slots
  // between adjacent teeth carry the insulated U, V and W phase conductors.
  for (let slot = 0; slot < 36; slot += 1) {
    const angle = (slot / 36) * Math.PI * 2 + Math.PI / 36;
    const [y, z] = radialPoint(0.505, angle);
    addMesh(statorGroup, new THREE.BoxGeometry(1.39, 0.105, 0.047), steel,
      [0, y, z], [angle, 0, 0], 'stator');
    const slotAngle = angle - Math.PI / 36;
    const [linerY, linerZ] = radialPoint(0.502, slotAngle);
    addMesh(windingGroup, new THREE.BoxGeometry(1.22, 0.018, 0.036), slotLiner,
      [0, linerY, linerZ], [slotAngle, 0, 0], 'windings');
  }

  // 4. Three-phase stator winding set. Each slot contains round insulated
  // conductor strands; each coil has two axial sides joined by formed copper
  // end turns at both ends of the stator. This creates the visible coil heads
  // and phase groups seen in a real cutaway motor.
  const coilMaterials = [copperA, copperB, copperC];
  for (let slot = 0; slot < 36; slot += 1) {
    const angle = (slot / 36) * Math.PI * 2;
    const phase = Math.floor(slot / 3) % 3;
    const material = coilMaterials[phase];
    for (let strand = 0; strand < 2; strand += 1) {
      const radius = 0.446 + strand * 0.027;
      const [y, z] = radialPoint(radius, angle);
      cylinderX(windingGroup, 0.0145, 1.40, material, 0, y, z, 'windings');
    }
  }
  // Twelve distributed coils (four groups per phase), each represented by
  // two insulated turns. Catmull-Rom tube paths form smooth end-turn bundles.
  for (let coil = 0; coil < 12; coil += 1) {
    const slotA = coil * 3;
    const slotB = (slotA + 9) % 36;
    const angleA = (slotA / 36) * Math.PI * 2;
    let angleB = (slotB / 36) * Math.PI * 2;
    while (angleB <= angleA) angleB += Math.PI * 2;
    const phaseMaterial = coilMaterials[coil % 3];
    for (let turn = 0; turn < 2; turn += 1) {
      const offset = turn * 0.027;
      const slotRadius = 0.446 + offset;
      const endRadius = 0.585 + (coil % 3) * 0.018 + turn * 0.012;
      const points = [];
      const at = (x, radius, angle) => {
        const [y, z] = radialPoint(radius, angle);
        return new THREE.Vector3(x, y, z);
      };
      points.push(at(-0.73, slotRadius, angleA));
      points.push(at(0.73, slotRadius, angleA));
      points.push(at(0.84, endRadius, angleA));
      for (let step = 1; step <= 7; step += 1) {
        const angle = angleA + (angleB - angleA) * step / 7;
        points.push(at(0.84, endRadius, angle));
      }
      points.push(at(0.73, slotRadius, angleB));
      points.push(at(-0.73, slotRadius, angleB));
      points.push(at(-0.84, endRadius, angleB));
      for (let step = 1; step <= 7; step += 1) {
        const angle = angleB - (angleB - angleA) * step / 7;
        points.push(at(-0.84, endRadius, angle));
      }
      const coilCurve = new THREE.CatmullRomCurve3(points, true, 'centripetal');
      const coilMesh = new THREE.Mesh(
        new THREE.TubeGeometry(coilCurve, 96, 0.0145, 9, true), phaseMaterial
      );
      coilMesh.castShadow = true;
      coilMesh.receiveShadow = true;
      coilMesh.userData.componentKey = 'windings';
      windingGroup.add(coilMesh);
    }
  }
  // Small lacing bands hold each coil head bundle together at the overhang.
  for (let side of [-1, 1]) {
    for (let index = 0; index < 12; index += 1) {
      const angle = (index / 12) * Math.PI * 2;
      const [y, z] = radialPoint(0.615, angle);
      addMesh(windingGroup, new THREE.SphereGeometry(0.018, 10, 8), slotLiner,
        [side * 0.84, y, z], null, 'windings');
    }
  }

  // 5. Squirrel-cage rotor: laminated steel core, skewed aluminium/copper
  // bars and short-circuit end rings. The fine circumferential seams make the
  // isolated rotor read as a real stacked rotor core.
  cylinderX(rotorGroup, 0.315, 1.22, steel, 0, 0, 0, 'rotor');
  for (let i = 0; i < 28; i += 1) {
    const angle = (i / 28) * Math.PI * 2;
    const [y, z] = radialPoint(0.306, angle);
    const bar = cylinderX(rotorGroup, 0.0095, 1.16, rotorBarMaterial, 0, y, z, 'rotor');
    bar.rotation.z = Math.PI / 2;
    bar.rotation.x = angle;
  }
  for (let i = 0; i < 24; i += 1) {
    const x = -0.575 + i * (1.15 / 23);
    torusX(rotorGroup, 0.316, 0.0035, laminationEdge, x, 'rotor');
  }
  cylinderX(rotorGroup, 0.337, 0.06, rotorBarMaterial, 0.61, 0, 0, 'rotor');
  cylinderX(rotorGroup, 0.337, 0.06, rotorBarMaterial, -0.61, 0, 0, 'rotor');
  // 6. Shaft and key.
  cylinderX(shaftGroup, 0.095, 2.75, steel, 0.08, 0, 0, 'shaft');
  addMesh(shaftGroup, new THREE.BoxGeometry(0.19, 0.035, 0.065), copperC, [0.48, 0.09, 0], null, 'shaft');

  // 8–9. Cast end shields with central bearing housings and fixing bolts.
  cylinderX(driveShieldGroup, 0.72, 0.15, blue, 1.02, 0, 0, 'driveShield');
  cylinderX(driveShieldGroup, 0.255, 0.18, blueDark, 1.13, 0, 0, 'driveShield');
  torusX(driveShieldGroup, 0.68, 0.025, steel, 1.105, 'driveShield');
  cylinderX(nonDriveShieldGroup, 0.72, 0.15, blue, -1.02, 0, 0, 'nonDriveShield');
  cylinderX(nonDriveShieldGroup, 0.255, 0.18, blueDark, -1.13, 0, 0, 'nonDriveShield');
  torusX(nonDriveShieldGroup, 0.68, 0.025, steel, -1.105, 'nonDriveShield');
  for (let i = 0; i < 8; i += 1) {
    const angle = (i / 8) * Math.PI * 2;
    const [y, z] = radialPoint(0.665, angle);
    addMesh(driveShieldGroup, new THREE.CylinderGeometry(0.026, 0.026, 0.035, 12), steel,
      [1.112, y, z], [0, 0, Math.PI / 2], 'driveShield');
    addMesh(nonDriveShieldGroup, new THREE.CylinderGeometry(0.026, 0.026, 0.035, 12), steel,
      [-1.112, y, z], [0, 0, Math.PI / 2], 'nonDriveShield');
  }
  // Bearings are represented by races and individual rolling elements.
  for (const [group, x] of [[driveBearingGroup, 1.14], [nonDriveBearingGroup, -1.14]]) {
    torusX(group, 0.172, 0.027, steel, x, 'bearings');
    torusX(group, 0.105, 0.018, darkSteel, x, 'bearings');
    torusX(group, 0.137, 0.009, rotorBarMaterial, x, 'bearings');
    for (let i = 0; i < 10; i += 1) {
      const angle = (i / 10) * Math.PI * 2;
      const [y, z] = radialPoint(0.137, angle);
      addMesh(group, new THREE.SphereGeometry(0.027, 12, 10), steel,
        [x, y, z], null, 'bearings');
    }
  }

  // 10. Rear cooling fan with a central hub and swept-looking radial blades.
  cylinderX(fanGroup, 0.12, 0.10, darkSteel, -1.43, 0, 0, 'fan');
  for (let i = 0; i < 10; i += 1) {
    const angle = (i / 10) * Math.PI * 2;
    const [y, z] = radialPoint(0.255, angle);
    addMesh(fanGroup, new THREE.BoxGeometry(0.07, 0.43, 0.095), steel,
      [-1.43, y, z], [angle, 0, 0.16], 'fan');
  }
  torusX(fanGroup, 0.39, 0.025, darkSteel, -1.43, 'fan');

  // 11. Fan cowl: open cylindrical guard with a rim, central hub and radial
  // grill bars, so the fan can be seen through it in the assembled view.
  const cowlSide = new THREE.Mesh(
    new THREE.CylinderGeometry(0.49, 0.49, 0.30, 64, 1, true), blueDark
  );
  cowlSide.rotation.z = Math.PI / 2;
  cowlSide.position.x = -1.62;
  cowlSide.castShadow = true;
  cowlSide.receiveShadow = true;
  cowlSide.userData.componentKey = 'fanCowl';
  fanCoverGroup.add(cowlSide);
  torusX(fanCoverGroup, 0.49, 0.035, blue, -1.79, 'fanCowl');
  torusX(fanCoverGroup, 0.49, 0.025, blue, -1.45, 'fanCowl');
  cylinderX(fanCoverGroup, 0.105, 0.07, blue, -1.80, 0, 0, 'fanCowl');
  for (let i = 0; i < 12; i += 1) {
    const angle = (i / 12) * Math.PI * 2;
    const [y, z] = radialPoint(0.255, angle);
    addMesh(fanCoverGroup, new THREE.BoxGeometry(0.045, 0.49, 0.025), steel,
      [-1.80, y, z], [angle, 0, 0], 'fanCowl');
  }

  // 2. Terminal box, cover and terminal hardware.
  addMesh(terminalGroup, new THREE.BoxGeometry(0.62, 0.34, 0.52), blueDark, [-0.05, 0.87, 0], null, 'terminal');
  addMesh(terminalGroup, new THREE.BoxGeometry(0.66, 0.07, 0.56), blue, [-0.05, 1.075, 0], null, 'terminal');
  for (let i = 0; i < 4; i += 1) {
    addMesh(terminalGroup, new THREE.CylinderGeometry(0.025, 0.025, 0.025, 12), steel, [-0.25 + i * 0.13, 1.12, 0.20], [Math.PI / 2, 0, 0], 'terminal');
  }

  // Mounting feet remain attached to the frame in the assembled model.
  addMesh(feetGroup, new THREE.BoxGeometry(1.6, 0.16, 0.95), blueDark, [0, -0.78, 0], null, 'frame');
  addMesh(feetGroup, new THREE.BoxGeometry(0.47, 0.18, 0.98), steel, [-0.55, -0.89, 0], null, 'frame');
  addMesh(feetGroup, new THREE.BoxGeometry(0.47, 0.18, 0.98), steel, [0.55, -0.89, 0], null, 'frame');

  // Air-gap field lines and pole indicators, used in Cutaway mode.
  for (let i = 0; i < 3; i += 1) {
    const field = new THREE.Mesh(new THREE.TorusGeometry(0.405 + i * 0.02, 0.009, 8, 64), fieldMaterial);
    field.rotation.y = Math.PI / 2;
    field.position.x = -0.35 + i * 0.35;
    fieldGroup.add(field);
  }
  addMesh(fieldGroup, new THREE.SphereGeometry(0.075, 18, 18), redMaterial, [1.19, 0.40, 0], null, '');
  addMesh(fieldGroup, new THREE.SphereGeometry(0.075, 18, 18), cyanMaterial, [1.19, -0.40, 0], null, '');

  // External mechanical loads remain attached to the shaft for assembled/cutaway views.
  cylinderX(loadGroup, 0.085, 0.36, steel, 1.63, 0, 0, '');
  const loadTypeGroups = {};
  ['No load', 'Constant torque', 'Fan / pump', 'Constant power', 'Linear (viscous)'].forEach((name) => {
    const group = new THREE.Group();
    group.visible = name === 'Fan / pump';
    loadGroup.add(group);
    loadTypeGroups[name] = group;
  });
  cylinderX(loadTypeGroups['Constant torque'], 0.34, 0.16, darkSteel, 1.98, 0, 0, '');
  addMesh(loadTypeGroups['Constant torque'], new THREE.BoxGeometry(0.38, 0.28, 0.22), blueDark, [1.99, 0.48, 0], null, '');
  cylinderX(loadTypeGroups['Fan / pump'], 0.13, 0.24, steel, 1.98, 0, 0, '');
  for (let i = 0; i < 7; i += 1) {
    const angle = (i / 7) * Math.PI * 2;
    addMesh(loadTypeGroups['Fan / pump'], new THREE.BoxGeometry(0.08, 0.58, 0.13), copperC, [2.02, Math.cos(angle) * 0.29, Math.sin(angle) * 0.29], [angle, 0, 0.18], '');
  }
  cylinderX(loadTypeGroups['Constant power'], 0.34, 0.48, steel, 2.04, 0, 0, '');
  cylinderX(loadTypeGroups['Constant power'], 0.48, 0.07, blue, 1.80, 0, 0, '');
  cylinderX(loadTypeGroups['Constant power'], 0.48, 0.07, blue, 2.28, 0, 0, '');
  cylinderX(loadTypeGroups['Linear (viscous)'], 0.40, 0.18, copperA, 2.02, 0, 0, '');
  for (let i = 0; i < 10; i += 1) {
    const angle = (i / 10) * Math.PI * 2;
    addMesh(loadTypeGroups['Linear (viscous)'], new THREE.BoxGeometry(0.12, 0.17, 0.055), steel, [2.03, Math.cos(angle) * 0.37, Math.sin(angle) * 0.37], [angle, 0, 0], '');
  }

  const groups = {
    frameGroup, cutawayFrameGroup, statorGroup, windingGroup, rotorGroup,
    shaftGroup, driveShieldGroup, driveBearingGroup, nonDriveShieldGroup,
    nonDriveBearingGroup, fanGroup, fanCoverGroup, terminalGroup,
    feetGroup, fieldGroup, loadGroup,
  };
  const componentGroupMap = {
    frame: [frameGroup, feetGroup],
    terminal: [terminalGroup],
    stator: [statorGroup],
    windings: [windingGroup],
    rotor: [rotorGroup],
    shaft: [shaftGroup],
    bearings: [driveBearingGroup, nonDriveBearingGroup],
    driveShield: [driveShieldGroup],
    nonDriveShield: [nonDriveShieldGroup],
    fan: [fanGroup],
    fanCowl: [fanCoverGroup],
  };
  const focusCameraPresets = {
    frame: { theta: 0.62, phi: 1.16, radius: 2.65, target: [0, -0.02, 0] },
    terminal: { theta: 0.62, phi: 1.18, radius: 2.05, target: [-0.05, 0.98, 0] },
    stator: { theta: Math.PI / 2, phi: 1.32, radius: 2.65, target: [0, 0, 0] },
    windings: { theta: Math.PI / 2, phi: 1.30, radius: 2.45, target: [0, 0, 0] },
    rotor: { theta: Math.PI / 2, phi: 1.31, radius: 2.55, target: [0, 0, 0] },
    shaft: { theta: 0.9, phi: 1.25, radius: 3.65, target: [0.08, 0, 0] },
    bearings: { theta: Math.PI / 2, phi: 1.30, radius: 3.25, target: [0, 0, 0] },
    driveShield: { theta: 0.35, phi: 1.20, radius: 2.1, target: [1.02, 0, 0] },
    nonDriveShield: { theta: 2.8, phi: 1.20, radius: 2.1, target: [-1.02, 0, 0] },
    fan: { theta: 2.8, phi: 1.20, radius: 2.05, target: [-1.43, 0, 0] },
    fanCowl: { theta: 2.8, phi: 1.20, radius: 2.0, target: [-1.59, 0, 0] },
  };

  let currentMode = 'Assembled';
  let currentFocus = null;
  let activeLoadType = 'Fan / pump';
  const resetGroupTransforms = () => Object.values(groups).forEach((group) => {
    group.position.set(0, 0, 0);
    group.rotation.set(0, 0, 0);
  });
  const applyMode = (mode) => {
    currentMode = mode;
    currentFocus = null;
    resetGroupTransforms();
    Object.values(groups).forEach((group) => { group.visible = true; });
    cutawayFrameGroup.visible = false;
    fieldGroup.visible = mode === 'Cutaway';

    if (mode === 'Cutaway') {
      frameGroup.visible = false;
      cutawayFrameGroup.visible = true;
      // Remove the drive-end shield to expose the rotor face and air gap.
      driveShieldGroup.visible = false;
      loadGroup.visible = true;
    }

    if (mode === 'Exploded') {
      // Match the reference's separated, two-row component layout.
      frameGroup.position.set(1.75, 0.62, 0);
      feetGroup.position.set(1.75, 0.62, 0);
      terminalGroup.position.set(1.75, 1.62, 0);
      statorGroup.position.set(0.02, 0.62, 0);
      windingGroup.position.set(-1.82, 0.62, 0);
      rotorGroup.position.set(0.02, -0.88, 0);
      shaftGroup.position.set(0.02, -0.88, 0);
      // Lower row follows the reference order: drive-end shield, rotor/shaft,
      // non-drive shield, cooling fan, then fan cowl at the far right.
      driveShieldGroup.position.set(-2.67, -0.88, 0);
      nonDriveShieldGroup.position.set(2.67, -0.88, 0);
      driveBearingGroup.position.set(-2.49, -0.88, 0);
      nonDriveBearingGroup.position.set(2.49, -0.88, 0);
      fanGroup.position.set(4.13, -0.88, 0);
      fanCoverGroup.position.set(5.33, -0.88, 0);
      frameGroup.visible = true;
      cutawayFrameGroup.visible = false;
      feetGroup.visible = true;
      fieldGroup.visible = false;
      loadGroup.visible = false;
    }
    setCamera(cameraPresets[mode] || cameraPresets.Assembled);
  };

  const setFocusPart = (partKey) => {
    if (!partKey) {
      applyMode(currentMode);
      return;
    }
    const focusGroups = componentGroupMap[partKey];
    if (!focusGroups) return;
    currentFocus = partKey;
    resetGroupTransforms();
    Object.values(groups).forEach((group) => { group.visible = false; });
    cutawayFrameGroup.visible = false;
    focusGroups.forEach((group) => { group.visible = true; });
    const preset = focusCameraPresets[partKey];
    if (preset) setCamera(preset);
  };

  const pointer = { down: false, x: 0, y: 0, moved: false, enabled: true };
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  const onPointerDown = (event) => {
    if (!pointer.enabled || event.button !== 0) return;
    pointer.down = true;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.moved = false;
    canvas.setPointerCapture?.(event.pointerId);
  };
  const onPointerMove = (event) => {
    if (!pointer.down || !pointer.enabled) return;
    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    if (Math.abs(dx) + Math.abs(dy) > 3) pointer.moved = true;
    // Reverse the old horizontal sign: dragging left now rotates the visible
    // model to the left, matching the requested direct-manipulation direction.
    theta += dx * 0.009;
    // Match direct manipulation on both axes: moving the pointer upward
    // moves the visible motor upward, not downward.
    phi -= dy * 0.009;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    updateCamera();
  };
  const onPointerUp = (event) => {
    if (!pointer.down) return;
    const wasClick = !pointer.moved;
    pointer.down = false;
    if (!wasClick || currentMode !== 'Exploded' || currentFocus) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointerNdc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);
    const intersections = raycaster.intersectObjects(root.children, true);
    const picked = intersections.find((hit) => hit.object.visible && hit.object.userData.componentKey);
    if (picked?.object?.userData?.componentKey) onPartPick?.(picked.object.userData.componentKey);
  };
  const onWheel = (event) => { event.preventDefault(); radius += event.deltaY * 0.004; updateCamera(); };
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);
  canvas.addEventListener('pointerleave', onPointerUp);
  canvas.addEventListener('wheel', onWheel, { passive: false });

  const resize = () => {
    const width = Math.max(1, canvas.clientWidth);
    const height = Math.max(1, canvas.clientHeight);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  let renderTime = 0;
  let lastFrameTime = null;
  let targetRotorRpm = 0;
  let rotorAngle = 0;
  let motorRunning = false;
  renderer.setAnimationLoop((timestamp) => {
    const seconds = lastFrameTime === null ? 0 : Math.min((timestamp - lastFrameTime) / 1000, 0.05);
    lastFrameTime = timestamp;
    renderTime += seconds;
    if (motorRunning) rotorAngle += (targetRotorRpm / 60) * Math.PI * 2 * seconds * 0.22;
    rotorGroup.rotation.x = rotorAngle;
    shaftGroup.rotation.x = rotorAngle;
    fanGroup.rotation.x = -rotorAngle;
    loadGroup.rotation.x = rotorAngle;
    fieldGroup.rotation.x = renderTime * 0.5;
    renderer.render(scene, camera);
  });

  const setLoadType = (type) => {
    activeLoadType = type;
    Object.entries(loadTypeGroups).forEach(([name, group]) => {
      group.visible = name === type && name !== 'No load';
    });
  };
  const setOrbitEnabled = (enabled) => { pointer.enabled = enabled; };
  const resetCamera = () => {
    if (currentFocus) setFocusPart(currentFocus);
    else setCamera(cameraPresets[currentMode] || cameraPresets.Assembled);
  };
  const setSelectedPart = (selected) => {
    root.traverse((object) => {
      if (!object.isMesh || !object.material || Array.isArray(object.material)) return;
      if (!Object.prototype.hasOwnProperty.call(object.userData, 'originalEmissive')) {
        object.userData.originalEmissive = object.material.emissive?.getHex?.() ?? 0;
      }
      if (selected && object.userData.componentKey === selected) {
        if (object.material.emissive) object.material.emissive.set('#1c806e');
      } else if (object.material.emissive) {
        object.material.emissive.setHex(object.userData.originalEmissive || 0);
      }
    });
  };
  const setRotorSpeed = (rpm, running) => { targetRotorRpm = rpm || 0; motorRunning = Boolean(running); };
  const dispose = () => {
    renderer.setAnimationLoop(null);
    observer.disconnect();
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerup', onPointerUp);
    canvas.removeEventListener('pointercancel', onPointerUp);
    canvas.removeEventListener('pointerleave', onPointerUp);
    canvas.removeEventListener('wheel', onWheel);
    scene.traverse((object) => {
      if (object.geometry) object.geometry.dispose();
      if (object.material) (Array.isArray(object.material) ? object.material : [object.material]).forEach((material) => material.dispose());
    });
    renderer.dispose();
  };
  onCanvasStatus?.({ setMode: applyMode, setLoadType, setOrbitEnabled, resetCamera, setSelectedPart, setFocusPart, setRotorSpeed, dispose, groups });
  return dispose;
}

function MotorViewer({ mode, selectedPart, focusedPart, currentRpm, running, loadType, onSelectPart }) {
  const canvasRef = useRef(null);
  const apiRef = useRef(null);
  const [orbitEnabled, setOrbitEnabled] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const viewerBoxRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current) return undefined;
    let dispose;
    try {
      dispose = makeMotorScene(canvasRef.current, (api) => { apiRef.current = api; }, onSelectPart);
    } catch (error) {
      console.error('3D motor viewer failed to initialise:', error);
    }
    return () => { dispose?.(); apiRef.current = null; };
  }, [onSelectPart]);

  useEffect(() => { apiRef.current?.setMode(mode); }, [mode]);
  useEffect(() => { apiRef.current?.setLoadType(loadType); }, [loadType]);
  useEffect(() => { apiRef.current?.setSelectedPart(selectedPart); }, [selectedPart]);
  useEffect(() => { apiRef.current?.setFocusPart(focusedPart); }, [focusedPart, mode]);
  useEffect(() => { apiRef.current?.setRotorSpeed(currentRpm, running); }, [currentRpm, running]);
  useEffect(() => {
    const onFullscreen = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFullscreen);
    return () => document.removeEventListener('fullscreenchange', onFullscreen);
  }, []);

  const toggleFullscreen = async () => {
    const target = viewerBoxRef.current;
    try {
      if (!document.fullscreenElement) await target?.requestFullscreen?.();
      else await document.exitFullscreen?.();
    } catch { /* Fullscreen may be blocked by the browser. */ }
  };

  const markerPositions = [
    ['frame', '01', '71%', '25%'],
    ['terminal', '02', '69%', '10%'],
    ['stator', '03', '50%', '19%'],
    ['windings', '04', '29%', '22%'],
    ['rotor', '05', '50%', '79%'],
    ['shaft', '06', '36%', '70%'],
    ['bearings', '07', '62%', '70%'],
    ['driveShield', '08', '22%', '81%'],
    ['nonDriveShield', '09', '66%', '68%'],
    ['fan', '10', '78%', '78%'],
    ['fanCowl', '11', '87%', '83%'],
  ];

  return (
    <div className="ims-viewer" ref={viewerBoxRef}>
      <canvas ref={canvasRef} className="ims-canvas" aria-label="Interactive three-dimensional induction motor. Drag in either direction to rotate the motor in the same direction; use the mouse wheel to zoom. In Exploded mode click a component to isolate it." />
      <div className="ims-viewer-grid-label">3D MOTOR VIEW · DRAG TO ORBIT · SCROLL TO ZOOM</div>
      <div className="ims-viewer-controls">
        <button type="button" className={orbitEnabled ? 'is-active' : ''} title="Toggle orbit interaction" onClick={() => { const next = !orbitEnabled; setOrbitEnabled(next); apiRef.current?.setOrbitEnabled(next); }}><Orbit size={16} /></button>
        <button type="button" title="Reset camera view" onClick={() => apiRef.current?.resetCamera()}><RotateCcw size={16} /></button>
        <button type="button" title={fullscreen ? 'Exit fullscreen' : 'Enter fullscreen'} onClick={toggleFullscreen}><Maximize2 size={16} /></button>
      </div>
      {mode === 'Exploded' && !focusedPart && (
        <div className="ims-explode-markers" aria-label="Select an exploded motor component">
          {markerPositions.map(([key, label, left, top]) => (
            <button
              type="button"
              key={key}
              className={`ims-explode-marker ${selectedPart === key ? 'active' : ''}`}
              style={{ left, top }}
              title={`Open component ${label}`}
              aria-label={`Open component ${label}`}
              onClick={() => onSelectPart(key)}
            >{label}</button>
          ))}
        </div>
      )}
      {mode === 'Cutaway' && <div className="ims-pole-labels"><span>N</span><span>S</span></div>}
      <div className="ims-viewer-bottom"><span className="ims-live-dot" /> {running ? 'SIMULATION RUNNING' : 'EDUCATIONAL 3D MODEL'} <span className="ims-viewer-bottom-right">{focusedPart ? 'COMPONENT DETAIL' : `${mode.toUpperCase()} VIEW`}</span></div>
    </div>
  );
}

function MetricCard({ metric, value }) {
  return (
    <div className="ims-metric-card" style={{ '--metric-color': metric.color }}>
      <div className="ims-metric-label">{metric.label}<span title={`${metric.label} is calculated from the current educational model.`}><HelpCircle size={12} /></span></div>
      <div className="ims-metric-value">{formatNumber(value, metric.key === 'rpm' || metric.key === 'syncRpm' ? 0 : 1)} <small>{metric.unit}</small></div>
    </div>
  );
}

function LineChart({ data, metrics, onDownload }) {
  const [hoverIndex, setHoverIndex] = useState(null);
  const width = 900; const height = 300;
  const margin = { left: 54, right: 24, top: 22, bottom: 42 };
  const plotWidth = width - margin.left - margin.right;
  const plotHeight = height - margin.top - margin.bottom;
  const safeData = data.length > 1 ? data : [{ time: 0, rpm: 0, current: 0 }];
  const xFor = (index) => margin.left + (index / Math.max(1, safeData.length - 1)) * plotWidth;
  const domainFor = (key) => {
    const values = safeData.map((point) => number(point[key], 0));
    const min = Math.min(0, ...values);
    let max = Math.max(1, ...values);
    if (max - min < 1) max = min + 1;
    return { min, max };
  };
  const yFor = (value, key) => {
    const domain = domainFor(key);
    return margin.top + plotHeight - ((value - domain.min) / (domain.max - domain.min)) * plotHeight;
  };
  const leftMetric = metrics[0];
  const rightMetric = metrics[1] || null;
  const leftDomain = leftMetric ? domainFor(leftMetric.key) : { min: 0, max: 1 };
  const rightDomain = rightMetric ? domainFor(rightMetric.key) : null;
  const nearestIndex = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = clamp((event.clientX - rect.left) / rect.width, 0, 1);
    return Math.round(ratio * (safeData.length - 1));
  };
  const hover = hoverIndex === null ? null : safeData[hoverIndex];

  return (
    <div className="ims-chart-wrap">
      <div className="ims-chart-toolbar"><span>Time response · {safeData.length} calculated samples</span><button type="button" className="ims-icon-button" onClick={onDownload} title="Download chart data as CSV"><ArrowDownToLine size={15} /></button></div>
      <svg viewBox={`0 0 ${width} ${height}`} className="ims-chart" role="img" aria-label="Interactive motor speed, current and selected metric curves" onMouseMove={(event) => setHoverIndex(nearestIndex(event))} onMouseLeave={() => setHoverIndex(null)}>
        {Array.from({ length: 5 }, (_, index) => {
          const y = margin.top + (index / 4) * plotHeight;
          const leftValue = leftDomain.max - (index / 4) * (leftDomain.max - leftDomain.min);
          const rightValue = rightDomain ? rightDomain.max - (index / 4) * (rightDomain.max - rightDomain.min) : null;
          return <g key={index}><line x1={margin.left} x2={width - margin.right} y1={y} y2={y} stroke="#304139" strokeDasharray="5 6" /><text x={margin.left - 9} y={y + 4} textAnchor="end" fill="#91a39a" fontSize="10">{formatNumber(leftValue, 0)}</text>{rightValue !== null && <text x={width - margin.right + 7} y={y + 4} textAnchor="start" fill="#91a39a" fontSize="10">{formatNumber(rightValue, 1)}</text>}</g>;
        })}
        {Array.from({ length: 6 }, (_, index) => {
          const x = margin.left + (index / 5) * plotWidth;
          return <g key={index}><line x1={x} x2={x} y1={margin.top} y2={margin.top + plotHeight} stroke="#24352d" strokeDasharray="3 7" /><text x={x} y={height - 15} textAnchor="middle" fill="#91a39a" fontSize="11">{formatNumber((safeData[safeData.length - 1]?.time || 0) * index / 5, 0)}</text></g>;
        })}
        <text x={width / 2} y={height - 2} textAnchor="middle" fill="#a6b2ac" fontSize="11">Time (s)</text>
        <text transform={`translate(15 ${height / 2}) rotate(-90)`} textAnchor="middle" fill="#a6b2ac" fontSize="11">{leftMetric?.label || 'Metric'}</text>
        {rightMetric && <text transform={`translate(${width - 4} ${height / 2}) rotate(90)`} textAnchor="middle" fill="#a6b2ac" fontSize="11">{rightMetric.label}</text>}
        {metrics.map((metric) => {
          const values = safeData.map((point) => number(point[metric.key], 0));
          const min = Math.min(0, ...values); const max = Math.max(1, ...values);
          const y = (value) => margin.top + plotHeight - ((value - min) / Math.max(0.0001, max - min)) * plotHeight;
          const path = safeData.map((point, index) => `${index === 0 ? 'M' : 'L'} ${xFor(index).toFixed(2)} ${y(number(point[metric.key], 0)).toFixed(2)}`).join(' ');
          return <path key={metric.key} d={path} fill="none" stroke={metric.color} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />;
        })}
        {hover && <line x1={xFor(hoverIndex)} x2={xFor(hoverIndex)} y1={margin.top} y2={margin.top + plotHeight} stroke="#d8e8df" strokeDasharray="4 4" opacity="0.7" />}
        {hover && metrics.map((metric) => <circle key={metric.key} cx={xFor(hoverIndex)} cy={yFor(number(hover[metric.key], 0), metric.key)} r="4" fill={metric.color} stroke="#0b1713" strokeWidth="2" />)}
      </svg>
      <div className="ims-chart-legend">{metrics.map((metric) => <span key={metric.key}><i style={{ background: metric.color }} />{metric.label}</span>)}</div>
      {hover && <div className="ims-chart-tooltip"><b>Time {formatNumber(hover.time, 2)} s</b>{metrics.map((metric) => <span key={metric.key}><i style={{ background: metric.color }} />{metric.label}: {formatNumber(hover[metric.key], 2)}</span>)}</div>}
    </div>
  );
}

function TorqueChart({ data, onDownload }) {
  const width = 900; const height = 270; const margin = { left: 58, right: 28, top: 20, bottom: 42 };
  const points = data.length ? data : [{ rpm: 0, motorTorque: 0, loadTorque: 0 }];
  const maxRpm = Math.max(1, ...points.map((item) => Math.abs(item.rpm)));
  const maxTorque = Math.max(1, ...points.map((item) => Math.max(item.motorTorque, item.loadTorque)));
  const x = (value) => margin.left + (value / maxRpm) * (width - margin.left - margin.right);
  const y = (value) => margin.top + (1 - value / maxTorque) * (height - margin.top - margin.bottom);
  const motorPath = points.map((point, index) => `${index ? 'L' : 'M'} ${x(Math.abs(point.rpm)).toFixed(2)} ${y(point.motorTorque).toFixed(2)}`).join(' ');
  const loadPath = points.map((point, index) => `${index ? 'L' : 'M'} ${x(Math.abs(point.rpm)).toFixed(2)} ${y(point.loadTorque).toFixed(2)}`).join(' ');
  return (
    <div className="ims-chart-wrap">
      <div className="ims-chart-toolbar"><span>Calculated torque against rotor speed</span><button type="button" className="ims-icon-button" onClick={onDownload} title="Download torque-speed data"><ArrowDownToLine size={15} /></button></div>
      <svg viewBox={`0 0 ${width} ${height}`} className="ims-chart" role="img" aria-label="Torque speed curve">
        {Array.from({ length: 5 }, (_, index) => { const yy = margin.top + index / 4 * (height - margin.top - margin.bottom); return <line key={index} x1={margin.left} x2={width - margin.right} y1={yy} y2={yy} stroke="#304139" strokeDasharray="5 6" />; })}
        <path d={motorPath} fill="none" stroke="#3295EF" strokeWidth="2.7" />
        <path d={loadPath} fill="none" stroke="#F6B65B" strokeWidth="2.4" strokeDasharray="7 5" />
        <text x={width / 2} y={height - 3} fill="#a6b2ac" textAnchor="middle" fontSize="11">Rotor speed (rpm)</text>
        <text transform={`translate(16 ${height / 2}) rotate(-90)`} fill="#a6b2ac" textAnchor="middle" fontSize="11">Torque (N·m)</text>
        <text x={margin.left} y={height - 18} fill="#91a39a" fontSize="10">0</text><text x={width - margin.right} y={height - 18} fill="#91a39a" textAnchor="end" fontSize="10">{formatNumber(maxRpm, 0)}</text>
      </svg>
      <div className="ims-chart-legend"><span><i style={{ background: '#3295EF' }} />Motor torque</span><span><i style={{ background: '#F6B65B' }} />Load torque</span></div>
    </div>
  );
}

function NumberField({ label, value, onChange, unit, min = 0, max = 10000, step = 0.1 }) {
  return <label className="ims-field"><span>{label}<HelpCircle size={12} title={`Set ${label.toLowerCase()}.`} /></span><div className="ims-input-unit"><input type="number" min={min} max={max} step={step} value={value} onChange={(event) => onChange(number(event.target.value, value))} /><em>{unit}</em></div></label>;
}

export default function InductionMotorSimulator() {
  const [parameters, setParameters] = useState(INITIAL_PARAMETERS);
  const [parameterTab, setParameterTab] = useState('Nameplate');
  const [viewMode, setViewMode] = useState('Assembled');
  const [duration, setDuration] = useState(15);
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [hasRun, setHasRun] = useState(false);
  const [selectedMetrics, setSelectedMetrics] = useState(['rpm', 'current']);
  const [selectedPart, setSelectedPart] = useState('');
  const [focusedPart, setFocusedPart] = useState(null);
  const [showAssistant, setShowAssistant] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackText, setFeedbackText] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const series = useMemo(() => simulateMotor(parameters, duration), [parameters, duration]);
  const currentIndex = clamp(Math.floor(elapsed / duration * (series.length - 1)), 0, series.length - 1);
  const currentPoint = series[currentIndex] || series[series.length - 1];
  const displayPoint = currentPoint || {};
  const warnings = [];
  if (parameters.appliedVoltage > parameters.ratedVoltage * 1.1) warnings.push('Applied voltage is above 110% of the rated voltage.');
  if ((parameters.appliedVoltage / Math.max(1, parameters.frequency)) > (parameters.ratedVoltage / Math.max(1, parameters.ratedFrequency)) * 1.1) warnings.push('Volts-per-hertz is above 110% of the rated value. Excessive V/Hz can increase magnetising current and risk core saturation.');
  if (parameters.frequency > parameters.ratedFrequency * 1.1) warnings.push('Supply frequency is more than 110% of the nameplate frequency.');
  const visibleSeries = hasRun ? series.slice(0, Math.max(2, currentIndex + 1)) : series;
  const selectedGraphMetrics = GRAPH_METRICS.filter((metric) => selectedMetrics.includes(metric.key));
  const loadDescription = LOAD_TYPES.find((item) => item.name === parameters.loadType)?.description || '';
  const selectedComponent = EXPLODED_COMPONENTS.find((item) => item.key === focusedPart) || null;
  const handleSelectPart = useCallback((partKey) => {
    setSelectedPart(partKey);
    setFocusedPart(partKey);
    setViewMode('Exploded');
  }, []);
  const handleShowAllParts = () => {
    setFocusedPart(null);
    setSelectedPart('');
    setViewMode('Exploded');
  };
  useEffect(() => {
    try {
      const raw = window.location.hash.startsWith('#motor=') ? window.location.hash.slice(7) : '';
      if (!raw) return;
      const shared = JSON.parse(decodeURIComponent(escape(atob(raw))));
      if (shared?.parameters) setParameters({ ...INITIAL_PARAMETERS, ...shared.parameters });
      if ([15, 30, 60].includes(shared?.duration)) setDuration(shared.duration);
      if (['Assembled', 'Cutaway', 'Exploded'].includes(shared?.viewMode)) setViewMode(shared.viewMode);
      setNotice('Shared simulator settings loaded.');
    } catch { setError('The shared settings link could not be read.'); }
  }, []);
  const updateParameter = (key, value) => setParameters((old) => ({ ...old, [key]: value }));

  useEffect(() => {
    if (!running) return undefined;
    const timer = window.setInterval(() => {
      setElapsed((old) => {
        const next = Math.min(duration, old + 0.15);
        if (next >= duration) setRunning(false);
        return next;
      });
    }, 100);
    return () => window.clearInterval(timer);
  }, [running, duration]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onKey = (event) => { if (event.key === 'Escape') { setShowAssistant(false); setShowFeedback(false); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const startSimulation = () => {
    setError(''); setNotice(''); setElapsed(0); setHasRun(true); setRunning(true);
  };
  const stopSimulation = () => setRunning(false);
  const resetSimulation = () => { setRunning(false); setElapsed(0); setHasRun(false); setNotice('Simulation reset.'); };
  const toggleMetric = (key) => setSelectedMetrics((old) => old.includes(key) ? old.filter((item) => item !== key) : [...old, key]);
  const downloadCsv = (kind) => {
    const headers = kind === 'torque' ? ['time_s', 'rotor_speed_rpm', 'motor_torque_Nm', 'load_torque_Nm'] : ['time_s', ...GRAPH_METRICS.map((item) => `${item.key}_${item.label.replaceAll(' ', '_')}`)];
    const rows = series.map((point) => kind === 'torque' ? [point.time, point.rpm, point.motorTorque, point.loadTorque] : [point.time, ...GRAPH_METRICS.map((item) => point[item.key])]);
    const csv = [headers, ...rows].map((row) => row.map((value) => String(value ?? '')).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = kind === 'torque' ? 'torque-speed-data.csv' : 'induction-motor-simulation.csv'; link.click(); URL.revokeObjectURL(url);
  };
  const saveConfiguration = () => {
    try { localStorage.setItem('3dew_induction_motor_config_v1', JSON.stringify({ parameters, duration, viewMode })); setNotice('Configuration saved in this browser.'); setError(''); }
    catch { setError('Could not save this configuration in browser storage.'); }
  };
  const loadConfiguration = () => {
    try {
      const stored = localStorage.getItem('3dew_induction_motor_config_v1');
      if (!stored) { setError('No saved configuration was found in this browser.'); return; }
      const parsed = JSON.parse(stored);
      if (!parsed?.parameters) throw new Error('Invalid saved configuration.');
      setParameters({ ...INITIAL_PARAMETERS, ...parsed.parameters }); setDuration([15, 30, 60].includes(parsed.duration) ? parsed.duration : 15); setViewMode(['Assembled', 'Cutaway', 'Exploded'].includes(parsed.viewMode) ? parsed.viewMode : 'Assembled'); setElapsed(0); setHasRun(false); setRunning(false); setNotice('Saved configuration loaded.'); setError('');
    } catch { setError('The saved configuration could not be loaded.'); }
  };
  const shareConfiguration = async () => {
    try {
      const encoded = btoa(unescape(encodeURIComponent(JSON.stringify({ parameters, duration, viewMode }))));
      const shareUrl = `${window.location.origin}${window.location.pathname}#motor=${encoded}`;
      await navigator.clipboard.writeText(shareUrl);
      setNotice('Share link copied. The link contains the current simulator settings.'); setError('');
    } catch { setError('Clipboard access is unavailable.'); }
  };
  const exportReport = () => window.print();
  const sendFeedback = async () => {
    if (!feedbackText.trim()) { setError('Enter a short description before copying feedback.'); return; }
    try { await navigator.clipboard.writeText(`3D Electro World — Induction Motor Simulator feedback\n\n${feedbackText.trim()}`); setNotice('Feedback copied. You can paste it into your preferred message or email app.'); setShowFeedback(false); setFeedbackText(''); setError(''); }
    catch { setError('Could not copy feedback. Please select and copy the text manually.'); }
  };
  const setTemplate = (template) => {
    const data = TEMPLATES[template];
    if (!data) return;
    setParameters((old) => ({ ...old, template, ...data, appliedVoltage: data.ratedVoltage, frequency: data.ratedFrequency }));
  };
  const finalMetrics = {
    ...displayPoint,
    syncRpm: displayPoint.syncRpm ?? (120 * parameters.frequency) / parameters.poles,
    peakCurrent: displayPoint.peakCurrent ?? number(parameters.ratedCurrent) * 5.8,
    peakMultiplier: displayPoint.peakMultiplier ?? 5.8,
    startTime: displayPoint.startTime ?? duration,
  };

  return (
    <main className="ims-page">
      <style>{`
        .ims-page{--ims-bg:#0B1713;--ims-panel:#14221D;--ims-panel2:#192923;--ims-field:#202d27;--ims-border:#304139;--ims-mint:#70CDB9;--ims-teal:#4DAE9B;--ims-text:#F1F5F2;--ims-muted:#A6B2AC;min-height:100vh;margin:-24px;padding:24px 30px 54px;background:var(--ims-bg);color:var(--ims-text);font-family:Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;box-sizing:border-box;}
        .ims-page *{box-sizing:border-box}.ims-page button,.ims-page input,.ims-page select,.ims-page textarea{font:inherit}.ims-page button{cursor:pointer}.ims-page button:disabled{opacity:.5;cursor:not-allowed}
        .ims-head{display:flex;justify-content:space-between;gap:18px;align-items:flex-start;margin-bottom:19px}.ims-breadcrumb{color:var(--ims-muted);font-size:11px;letter-spacing:.04em;margin-bottom:10px}.ims-head h1{font-size:clamp(23px,2.2vw,31px);line-height:1.15;margin:0;font-weight:800;letter-spacing:-.035em}.ims-subtitle{color:var(--ims-muted);font-size:12px;margin:9px 0 0}.ims-warning-pill{display:flex;align-items:center;gap:7px;background:#372b1b;border:1px solid #76532a;color:#f3bd70;border-radius:7px;padding:9px 12px;font-size:11px;font-weight:700;white-space:nowrap}
        .ims-topline{display:flex;justify-content:space-between;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:16px}.ims-mode-group{display:flex;gap:5px;background:#101d17;border:1px solid var(--ims-border);border-radius:9px;padding:4px}.ims-mode-group button{border:0;background:transparent;color:var(--ims-muted);padding:9px 15px;border-radius:6px;font-size:12px;font-weight:700}.ims-mode-group button.active{background:#244138;color:#bdf2e5;box-shadow:inset 0 0 0 1px #3b7162}.ims-time-status{color:var(--ims-muted);font-size:11px;display:flex;align-items:center;gap:8px}.ims-time-status strong{color:var(--ims-mint);font-variant-numeric:tabular-nums}
        .ims-main-grid{display:grid;grid-template-columns:minmax(0,1.9fr) minmax(330px,1fr);gap:20px;align-items:start}.ims-left-col{min-width:0;display:grid;gap:18px}.ims-panel{background:var(--ims-panel);border:1px solid var(--ims-border);border-radius:12px;overflow:hidden}.ims-viewer{height:clamp(370px,48vw,510px);position:relative;overflow:hidden;background:radial-gradient(ellipse at 52% 42%,#1b3028 0%,#0b1713 68%);border:1px solid #304139;border-radius:12px}.ims-canvas{display:block;width:100%;height:100%;touch-action:none;outline:none}.ims-viewer-grid-label{position:absolute;top:15px;left:17px;color:#8da99b;font-size:9px;letter-spacing:.16em;pointer-events:none}.ims-viewer-controls{position:absolute;top:12px;right:12px;display:flex;gap:6px}.ims-viewer-controls button,.ims-icon-button{width:34px;height:33px;border:1px solid #3a5147;border-radius:7px;background:#13221ddd;color:#e1eee6;display:grid;place-items:center}.ims-viewer-controls button.is-active{color:var(--ims-mint);border-color:#5ba994;background:#1c3a31}.ims-viewer-bottom{position:absolute;left:14px;right:14px;bottom:12px;display:flex;align-items:center;gap:7px;color:#9ab0a4;font-size:9px;letter-spacing:.13em;pointer-events:none}.ims-live-dot{width:7px;height:7px;border-radius:50%;background:#70d5ad;box-shadow:0 0 10px #70d5ad}.ims-viewer-bottom-right{margin-left:auto}.ims-explode-labels{position:absolute;left:14px;top:50px;display:grid;gap:5px;max-width:150px}.ims-explode-labels button{font-size:9px;color:#baf0df;background:#17352bdb;border:1px solid #477e68;padding:4px 7px;border-radius:5px;text-align:left}.ims-explode-labels button.active{background:#28604c;border-color:#70cdb9;color:white}.ims-pole-labels{position:absolute;right:18px;bottom:52px;display:grid;gap:6px}.ims-pole-labels span{width:23px;height:23px;display:grid;place-items:center;border-radius:50%;font-size:10px;font-weight:800;color:white;background:#d64750}.ims-pole-labels span+span{background:#367ed0}
        .ims-explode-markers{position:absolute;inset:0;z-index:4;pointer-events:none}
        .ims-explode-marker{position:absolute;transform:translate(-50%,-50%);width:22px;height:22px;padding:0;border:1px solid #e4eee8;border-radius:50%;display:grid;place-items:center;background:#dce9e1;color:#20332a;font-size:10px;font-weight:850;box-shadow:0 2px 8px #0008;pointer-events:auto;transition:transform .15s ease,background .15s ease,border-color .15s ease}
        .ims-explode-marker:hover,.ims-explode-marker.active{transform:translate(-50%,-50%) scale(1.14);background:#70cdb9;border-color:#b7f3e4;color:#0b2119}
        .ims-component-groups{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;padding:15px 16px 17px}
        .ims-component-group h3{font-size:9px;letter-spacing:.12em;color:#8fa69a;margin:0 0 9px;font-weight:800}
        .ims-component-list{display:grid;gap:7px}
        .ims-component-list button{display:flex;align-items:center;gap:9px;min-width:0;text-align:left;padding:6px 7px;border:1px solid transparent;border-radius:7px;background:transparent;color:#e0ebe3;font-size:11px;font-weight:650;line-height:1.35}
        .ims-component-list button:hover,.ims-component-list button.active{background:#1e382d;border-color:#477665;color:#c7f5e6}
        .ims-component-number{flex:0 0 22px;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;background:#dce9e1;color:#21362b;font-size:10px;font-weight:850}
        .ims-component-list button.active .ims-component-number{background:#70cdb9;color:#09231a}
        .ims-part-focus-body{display:flex;align-items:center;gap:14px}
        .ims-part-focus-number{flex:0 0 36px;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:#dce9e1;color:#20332a;font-size:14px;font-weight:900}
        .ims-part-focus-copy{flex:1;min-width:0}
        .ims-part-focus-copy>span{font-size:9px;letter-spacing:.13em;color:#70cdb9;font-weight:850}
        .ims-part-focus-copy h3{font-size:14px;margin:4px 0 5px;color:#f1f5f2}
        .ims-part-focus-copy p{font-size:11px;line-height:1.55;color:#a6b2ac;margin:0}
        @media(max-width:900px){.ims-component-groups{grid-template-columns:1fr;gap:14px}.ims-part-focus-body{align-items:flex-start;flex-wrap:wrap}.ims-part-focus-copy{flex:1 1 calc(100% - 55px)}}
        .ims-toolbar{display:flex;align-items:center;gap:7px;flex-wrap:wrap;padding:13px;background:var(--ims-panel);border:1px solid var(--ims-border);border-radius:10px}.ims-power{display:flex;align-items:center;gap:8px;background:var(--ims-mint);color:#10231d;border:0;border-radius:7px;padding:10px 15px;font-size:12px;font-weight:800}.ims-power.running{background:#d77b65;color:#23140f}.ims-duration{height:36px;background:var(--ims-field);color:var(--ims-text);border:1px solid var(--ims-border);border-radius:7px;padding:0 8px;font-size:11px}.ims-toolbar-spacer{flex:1}.ims-toolbar .ims-icon-button{width:36px;height:36px}.ims-status-text{font-size:10px;color:var(--ims-muted);margin-left:4px}.ims-section-head{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:16px 17px;border-bottom:1px solid #304139}.ims-section-head h2{font-size:15px;margin:0;font-weight:750}.ims-section-head p{font-size:10px;color:var(--ims-muted);margin:5px 0 0}.ims-section-body{padding:16px}.ims-parameter-panel{position:sticky;top:12px;max-height:calc(100vh - 24px);overflow:auto;scrollbar-color:#40584c #15231d;scrollbar-width:thin}.ims-param-tabs{display:grid;grid-template-columns:repeat(3,1fr);border-bottom:1px solid var(--ims-border)}.ims-param-tabs button{background:transparent;border:0;color:var(--ims-muted);padding:13px 8px;font-size:12px;font-weight:700;border-bottom:2px solid transparent}.ims-param-tabs button.active{color:#eaf7f1;background:#192b23;border-bottom-color:var(--ims-mint)}.ims-tab-intro{color:var(--ims-muted);font-size:11px;line-height:1.5;margin:0 0 15px}.ims-edit-tag{font-size:9px;color:var(--ims-mint);font-weight:800;letter-spacing:.12em}.ims-field{display:block;margin-bottom:12px;min-width:0}.ims-field>span{display:flex;align-items:center;justify-content:space-between;gap:7px;color:#c3d0c9;font-size:10px;margin-bottom:6px}.ims-field>span svg{color:#758b7e}.ims-input-unit{display:flex;align-items:center;background:var(--ims-field);border:1px solid #3a4e43;border-radius:7px;min-width:0}.ims-input-unit input{width:100%;min-width:0;background:transparent;color:#f5faf6;border:0;outline:none;padding:10px 10px;font-size:12px}.ims-input-unit em{font-style:normal;color:var(--ims-muted);font-size:10px;padding:0 10px;white-space:nowrap}.ims-field select{width:100%;background:var(--ims-field);color:var(--ims-text);border:1px solid #3a4e43;border-radius:7px;padding:10px;font-size:11px}.ims-form-grid{display:grid;grid-template-columns:1fr 1fr;gap:0 12px}.ims-range-row{margin:16px 0}.ims-range-heading{display:flex;justify-content:space-between;gap:10px;color:#c3d0c9;font-size:11px;margin-bottom:9px}.ims-range-heading strong{color:var(--ims-mint);font-size:12px} .ims-page input[type=range]{width:100%;accent-color:var(--ims-mint);cursor:pointer}.ims-segment{display:flex;gap:6px;background:#0e1b15;padding:4px;border:1px solid var(--ims-border);border-radius:8px}.ims-segment button{flex:1;background:transparent;color:var(--ims-muted);border:0;padding:8px;border-radius:6px;font-size:11px}.ims-segment button.active{background:#29473b;color:#dff8ed}.ims-warning-card{margin-top:15px;background:#38281c;border:1px solid #87502c;border-radius:8px;padding:12px;color:#f2c08b}.ims-warning-card b{font-size:11px;display:flex;align-items:center;gap:7px}.ims-warning-card ul{padding-left:17px;margin:9px 0 0;font-size:10px;line-height:1.5}.ims-load-option{display:flex;width:100%;text-align:left;gap:10px;align-items:center;border:1px solid #34483e;border-radius:7px;background:#17251e;color:#c4d0c8;padding:9px;margin:6px 0;font-size:11px}.ims-load-option.active{border-color:#70cdb9;background:#213c31;color:#e4fff5}.ims-load-option i{width:7px;height:7px;border-radius:50%;background:#586f62}.ims-load-option.active i{background:var(--ims-mint);box-shadow:0 0 7px var(--ims-mint)}.ims-educational-note{font-size:9px;color:#91a39a;margin-top:14px;border-top:1px solid #304139;padding-top:12px;line-height:1.5}
        .ims-metrics-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}.ims-metric-card{background:var(--ims-panel2);border:1px solid #304139;border-radius:8px;padding:13px 12px;min-width:0}.ims-metric-label{display:flex;align-items:center;justify-content:space-between;gap:5px;color:#a6b2ac;font-size:10px;min-height:27px}.ims-metric-label span{display:flex;color:#64796d}.ims-metric-value{font-size:21px;font-weight:800;margin-top:7px;color:var(--metric-color);font-variant-numeric:tabular-nums;overflow-wrap:anywhere}.ims-metric-value small{font-size:10px;color:#a6b2ac;font-weight:500}.ims-graph-buttons{display:flex;flex-wrap:wrap;gap:7px;margin-bottom:14px}.ims-graph-buttons button{background:#17251e;color:#9cacA2;border:1px solid #34483e;border-radius:6px;padding:7px 9px;font-size:10px}.ims-graph-buttons button.active{color:#f0f9f4;border-color:var(--metric-color);background:#20382e}.ims-chart-wrap{position:relative;background:#0d1914;border:1px solid #2c4036;border-radius:8px;padding:10px 11px 6px}.ims-chart-toolbar{display:flex;justify-content:space-between;align-items:center;color:#93a69a;font-size:10px;padding:0 2px 6px}.ims-chart{width:100%;display:block;overflow:visible}.ims-chart-legend{display:flex;gap:13px;flex-wrap:wrap;padding:6px 7px 8px;color:#a8b7ae;font-size:10px}.ims-chart-legend span{display:flex;align-items:center;gap:6px}.ims-chart-legend i,.ims-chart-tooltip i{width:7px;height:7px;border-radius:50%;display:inline-block}.ims-chart-tooltip{position:absolute;top:38px;right:20px;z-index:2;background:#1b2a23;border:1px solid #50685a;border-radius:7px;padding:9px 11px;display:grid;gap:5px;min-width:150px;color:#eaf4ed;font-size:10px;pointer-events:none;box-shadow:0 8px 24px #0006}.ims-chart-tooltip span{display:flex;align-items:center;gap:6px;color:#b9c8bf}.ims-warning-text{color:#f4c07f}.ims-floating-assistant{position:fixed;right:24px;bottom:24px;z-index:30;width:52px;height:52px;border:0;border-radius:50%;display:grid;place-items:center;color:white;background:linear-gradient(135deg,#3295ef,#7954db);box-shadow:0 9px 28px #346be888}.ims-popover{position:fixed;right:24px;bottom:88px;z-index:31;width:min(340px,calc(100vw - 32px));padding:16px;background:#17251e;border:1px solid #486254;border-radius:12px;box-shadow:0 18px 55px #0009}.ims-popover h3{margin:0 0 9px;font-size:14px}.ims-popover p{font-size:11px;color:#b5c6bb;line-height:1.6}.ims-modal-backdrop{position:fixed;inset:0;background:#0009;z-index:50;display:grid;place-items:center;padding:20px}.ims-modal{width:min(540px,100%);max-height:85vh;overflow:auto;background:#14221d;border:1px solid #40584c;border-radius:12px;padding:19px;box-shadow:0 22px 70px #000a}.ims-modal-head{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:13px}.ims-modal-head h3{font-size:16px;margin:0}.ims-modal textarea{width:100%;min-height:130px;background:#202d27;color:#f1f5f2;border:1px solid #40584c;border-radius:8px;padding:10px;resize:vertical}.ims-primary-button{border:0;border-radius:7px;background:var(--ims-mint);color:#10231d;padding:10px 14px;font-weight:800;font-size:11px}.ims-secondary-button{border:1px solid #40584c;background:#203128;color:#e4eee7;border-radius:7px;padding:9px 12px;font-size:11px}.ims-notice{font-size:11px;color:#7bd8b9;margin:9px 0}.ims-error{font-size:11px;color:#ff958c;margin:9px 0}.ims-mode-caption{font-size:10px;color:#9eada4;line-height:1.5;margin-top:10px}.ims-chart-section{margin-top:18px}.ims-mode-section{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.ims-showparts-btn{border:1px solid #40584c;background:#1c3027;color:#bce9d8;border-radius:7px;padding:8px 11px;font-size:10px;font-weight:700}.ims-link-button{border:0;background:transparent;color:#70cdb9;text-decoration:underline;font-size:9px;padding:0 2px}.ims-bottom-note{font-size:9px;color:#91a39a;margin-top:10px}.ims-parts-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.ims-parts-grid button{background:#1a2a22;border:1px solid #3b5145;color:#d2e1d7;border-radius:7px;text-align:left;padding:10px;font-size:11px}.ims-parts-grid button.active{border-color:#70cdb9;color:#aaf0dd}.ims-page select:focus,.ims-page input:focus,.ims-page textarea:focus,.ims-page button:focus-visible{outline:2px solid #70cdb9;outline-offset:2px}
        @media(max-width:1050px){.ims-main-grid{grid-template-columns:minmax(0,1.3fr) minmax(300px,1fr)}.ims-metrics-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
        @media(max-width:780px){.ims-page{margin:-18px;padding:18px 14px 45px}.ims-main-grid{grid-template-columns:minmax(0,1fr)}.ims-parameter-panel{position:static;max-height:none;overflow:visible}.ims-head{display:block}.ims-warning-pill{display:inline-flex;margin-top:12px}.ims-metrics-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.ims-viewer{height:390px}.ims-toolbar-spacer{display:none}}
        @media(max-width:420px){.ims-form-grid{grid-template-columns:1fr}.ims-metrics-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.ims-mode-group button{padding:8px 10px}.ims-toolbar{gap:6px}.ims-toolbar .ims-icon-button{width:33px;height:33px}.ims-viewer{height:330px}.ims-metric-value{font-size:18px}}
        @media print{.ims-page{margin:0;padding:10px;background:white;color:#111}.ims-toolbar,.ims-parameter-panel,.ims-floating-assistant,.ims-viewer-controls,.ims-popover{display:none!important}.ims-panel,.ims-viewer{break-inside:avoid;background:#fff!important;color:#111!important}.ims-viewer{height:300px}.ims-metric-card{background:#fff!important}.ims-metric-label,.ims-chart-legend,.ims-section-head p{color:#333!important}}
      `}</style>

      <header className="ims-head">
        <div><div className="ims-breadcrumb">Simulators <span> / </span> Electrical machines</div><h1>Induction Motor Simulator: Slip &amp; Torque</h1><p className="ims-subtitle">Interactive three-phase induction motor · educational model</p></div>
        {warnings.length > 0 && <div className="ims-warning-pill"><AlertTriangle size={14} /> Nominal conditions not met ({warnings.length})</div>}
      </header>

      <div className="ims-topline">
        <div className="ims-mode-section"><div className="ims-mode-group" role="group" aria-label="Motor visualisation mode">{['Assembled', 'Cutaway', 'Exploded'].map((mode) => <button type="button" key={mode} className={viewMode === mode ? 'active' : ''} onClick={() => { setFocusedPart(null); setSelectedPart(''); setViewMode(mode); }}>{mode}</button>)}</div><button type="button" className="ims-showparts-btn" onClick={handleShowAllParts}>Show all parts</button></div>
        <div className="ims-time-status"><span className="ims-live-dot" /> <Clock3 size={14} /> {running ? 'RUNNING' : hasRun ? 'DONE' : 'READY'} <strong>{formatClock(elapsed)} / {formatClock(duration)}</strong> <span>· 1:40 reference timer</span></div>
      </div>

      <div className="ims-main-grid">
        <div className="ims-left-col">
          <MotorViewer mode={viewMode} selectedPart={selectedPart} focusedPart={focusedPart} currentRpm={displayPoint.rpm || 0} running={running} loadType={parameters.loadType} onSelectPart={handleSelectPart} />
          {viewMode === 'Exploded' && focusedPart && selectedComponent && (
            <section className="ims-panel ims-part-focus-card">
              <div className="ims-section-body ims-part-focus-body">
                <div className="ims-part-focus-number">{selectedComponent.number}</div>
                <div className="ims-part-focus-copy"><span>COMPONENT DETAIL</span><h3>{selectedComponent.name}</h3><p>{selectedComponent.description}</p></div>
                <button type="button" className="ims-showparts-btn" onClick={handleShowAllParts}>Show all parts</button>
              </div>
            </section>
          )}
          {viewMode === 'Exploded' && !focusedPart && (
            <section className="ims-panel ims-component-catalog">
              <div className="ims-section-head"><div><h2>Exploded components</h2><p>Select a component below or click its 3D part to open an isolated close-up.</p></div><span className="ims-edit-tag">11 COMPONENTS</span></div>
              <div className="ims-component-groups">
                {['STATOR', 'ROTOR', 'END SHIELDS & COOLING'].map((groupName) => (
                  <div className="ims-component-group" key={groupName}>
                    <h3>{groupName}</h3>
                    <div className="ims-component-list">
                      {EXPLODED_COMPONENTS.filter((item) => item.group === groupName).map((item) => (
                        <button type="button" key={item.key} onClick={() => handleSelectPart(item.key)} className={selectedPart === item.key ? 'active' : ''}>
                          <span className="ims-component-number">{item.number}</span><span>{item.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
          <div className="ims-toolbar">
            <button type="button" className={`ims-power ${running ? 'running' : ''}`} onClick={running ? stopSimulation : startSimulation}>{running ? <Pause size={15} /> : <Play size={15} fill="currentColor" />} {running ? 'Pause simulation' : 'Power on'}</button>
            <select className="ims-duration" aria-label="Simulation duration" value={duration} onChange={(event) => { setDuration(number(event.target.value, 15)); setElapsed(0); setHasRun(false); setRunning(false); }}><option value={15}>15 s</option><option value={30}>30 s</option><option value={60}>60 s</option></select>
            <button type="button" className="ims-icon-button" title="Load saved configuration" onClick={loadConfiguration}><FolderOpen size={16} /></button>
            <button type="button" className="ims-icon-button" title="Save configuration" onClick={saveConfiguration}><Save size={16} /></button>
            <button type="button" className="ims-icon-button" title="Share current configuration" onClick={shareConfiguration}><Share2 size={16} /></button>
            <button type="button" className="ims-icon-button" title="Print or save simulator report as PDF" onClick={exportReport}><FileText size={16} /></button>
            <button type="button" className="ims-icon-button" title="Report a problem" onClick={() => setShowFeedback(true)}><Bug size={16} /></button>
            <span className="ims-toolbar-spacer" />
            <button type="button" className="ims-icon-button" title="Reset simulation" onClick={resetSimulation}><Square size={14} /></button>
            <span className="ims-status-text">{running ? 'Running model…' : hasRun ? 'Simulation complete / paused' : 'Ready to simulate'}</span>
          </div>

          <section className="ims-panel">
            <div className="ims-section-head"><div><h2>Live values</h2><p>{running ? 'Live calculated response' : hasRun ? `Completed duration ${formatNumber(elapsed, 1)} / ${duration} s` : 'Calculated reference state · press Power on to run'}</p></div><span className="ims-time-status"><i className="ims-live-dot" /> {running ? 'RUNNING' : hasRun ? 'DONE' : 'READY'}</span></div>
            <div className="ims-section-body"><div className="ims-metrics-grid">{METRICS.map((metric) => <MetricCard key={metric.key} metric={metric} value={finalMetrics[metric.key] ?? 0} />)}</div><div className="ims-bottom-note">Educational model · Not for industrial sizing. <button type="button" className="ims-link-button" onClick={() => setShowFeedback(true)}>Found a mistake? Let us know</button></div></div>
          </section>

          <section className="ims-panel ims-chart-section">
            <div className="ims-section-head"><div><h2>Speed and current curves</h2><p>Generated from the current electrical and mechanical parameters</p></div></div>
            <div className="ims-section-body">
              <div className="ims-graph-buttons">{GRAPH_METRICS.map((metric) => <button type="button" key={metric.key} className={selectedMetrics.includes(metric.key) ? 'active' : ''} style={{ '--metric-color': metric.color }} onClick={() => toggleMetric(metric.key)}>{selectedMetrics.includes(metric.key) ? '✓ ' : ''}{metric.label}</button>)}</div>
              {selectedGraphMetrics.length > 0 ? <LineChart data={visibleSeries} metrics={selectedGraphMetrics} onDownload={() => downloadCsv('response')} /> : <div className="ims-mode-caption">Select at least one metric to display its curve.</div>}
              <div className="ims-bottom-note">The first selected metric uses the left axis and the second uses the right axis; additional selected curves are scaled individually. Hover to inspect calculated values.</div>
            </div>
          </section>

          <section className="ims-panel ims-chart-section">
            <div className="ims-section-head"><div><h2>Torque-speed curve</h2><p>Motor torque and connected-load torque against rotor speed</p></div></div>
            <div className="ims-section-body"><TorqueChart data={visibleSeries} onDownload={() => downloadCsv('torque')} /></div>
          </section>
          <div className="ims-bottom-note">Model assumptions: a simplified torque-slip characteristic based on a Thevenin-style educational approximation. Values are illustrative, not a substitute for manufacturer data or an engineering design calculation.</div>
        </div>

        <aside className="ims-panel ims-parameter-panel">
          <div className="ims-section-head"><div><h2>Parameters</h2><p>Motor nameplate and applied operating conditions</p></div><button type="button" className="ims-icon-button" title="Restore default parameters" onClick={() => { setParameters(INITIAL_PARAMETERS); setDuration(15); setElapsed(0); setHasRun(false); setRunning(false); setNotice('Default parameters restored.'); }}><RotateCcw size={15} /></button></div>
          <div className="ims-param-tabs">{['Nameplate', 'Conditions', 'Load'].map((tab) => <button type="button" key={tab} className={parameterTab === tab ? 'active' : ''} onClick={() => setParameterTab(tab)}>{tab}</button>)}</div>
          <div className="ims-section-body">
            {parameterTab === 'Nameplate' && <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}><p className="ims-tab-intro" style={{ margin: 0 }}>Motor's rated reference values</p><span className="ims-edit-tag">EDITABLE</span></div>
              <label className="ims-field"><span>Nameplate template</span><select value={parameters.template} onChange={(event) => setTemplate(event.target.value)}>{Object.keys(TEMPLATES).map((template) => <option key={template}>{template}</option>)}</select></label>
              <p className="ims-mode-caption">Reference: {parameters.ratedVoltage} V · {parameters.ratedFrequency} Hz · {parameters.poles}-pole · IEC 60034 · IE3 illustrative motor</p>
              <div className="ims-form-grid"><NumberField label="Rated power" value={parameters.ratedPower} unit="kW" min={0.1} max={500} step={0.1} onChange={(value) => updateParameter('ratedPower', value)} /><NumberField label="Rated voltage" value={parameters.ratedVoltage} unit="V" min={1} max={15000} step={1} onChange={(value) => updateParameter('ratedVoltage', value)} /><NumberField label="Rated current" value={parameters.ratedCurrent} unit="A" min={0.1} max={2000} step={0.1} onChange={(value) => updateParameter('ratedCurrent', value)} /><NumberField label="Rated frequency" value={parameters.ratedFrequency} unit="Hz" min={1} max={400} step={1} onChange={(value) => updateParameter('ratedFrequency', value)} /></div>
              <label className="ims-field"><span>Number of poles</span><select value={parameters.poles} onChange={(event) => updateParameter('poles', number(event.target.value, 4))}><option value="2">2 poles</option><option value="4">4 poles</option><option value="6">6 poles</option><option value="8">8 poles</option></select></label>
            </>}

            {parameterTab === 'Conditions' && <>
              <p className="ims-tab-intro">External electrical supply conditions applied to the motor.</p>
              <div className="ims-range-row"><div className="ims-range-heading"><span>Applied line voltage</span><strong>{parameters.appliedVoltage} V</strong></div><input type="range" min="200" max="480" step="5" value={parameters.appliedVoltage} onChange={(event) => updateParameter('appliedVoltage', number(event.target.value))} /></div>
              <div className="ims-range-row"><div className="ims-range-heading"><span>Supply frequency</span><strong>{parameters.frequency} Hz</strong></div><input type="range" min="25" max="75" step="1" value={parameters.frequency} onChange={(event) => updateParameter('frequency', number(event.target.value))} /></div>
              <div className="ims-field"><span>Phase sequence</span><div className="ims-segment">{['ABC', 'ACB'].map((sequence) => <button type="button" key={sequence} className={parameters.phaseSequence === sequence ? 'active' : ''} onClick={() => updateParameter('phaseSequence', sequence)}>{sequence}</button>)}</div></div>
              <label className="ims-field"><span>Starting method</span><select value={parameters.startingMethod} onChange={(event) => updateParameter('startingMethod', event.target.value)}><option>Direct on line (DOL)</option><option>Star-delta</option><option>Soft starter</option></select></label>
              <p className="ims-mode-caption">{parameters.startingMethod === 'Direct on line (DOL)' ? 'Full line voltage is applied at once; this gives the highest starting current.' : parameters.startingMethod === 'Star-delta' ? 'The star connection reduces phase voltage and starting torque during the start period.' : 'A controlled voltage ramp reduces starting current and torque during acceleration.'}</p>
              {warnings.length > 0 && <div className="ims-warning-card"><b><AlertTriangle size={14} /> Nominal conditions not met</b><ul>{warnings.map((warning) => <li key={warning}>{warning}</li>)}</ul></div>}
            </>}

            {parameterTab === 'Load' && <>
              <p className="ims-tab-intro">Mechanical load connected to the motor shaft.</p>
              <div className="ims-range-row"><div className="ims-range-heading"><span>Mechanical load</span><strong>{parameters.loadPercent}%</strong></div><input type="range" min="0" max="125" step="1" value={parameters.loadPercent} onChange={(event) => updateParameter('loadPercent', number(event.target.value))} /></div>
              <div className="ims-field"><span>Load type</span>{LOAD_TYPES.map((option) => <button type="button" key={option.name} className={`ims-load-option ${parameters.loadType === option.name ? 'active' : ''}`} onClick={() => updateParameter('loadType', option.name)}><i />{option.name}</button>)}</div>
              <p className="ims-mode-caption">{loadDescription}</p>
              <div className="ims-range-row"><div className="ims-range-heading"><span>Load inertia</span><strong>{parameters.inertiaMultiple} × J_motor</strong></div><input type="range" min="0" max="20" step="1" value={parameters.inertiaMultiple} onChange={(event) => updateParameter('inertiaMultiple', number(event.target.value))} /></div>
              <div className="ims-range-row"><div className="ims-range-heading"><span>Load step applied at 10 s</span><strong>{parameters.loadStep}%</strong></div><input type="range" min="0" max="100" step="5" value={parameters.loadStep} onChange={(event) => updateParameter('loadStep', number(event.target.value))} /></div>
            </>}
            <div className="ims-educational-note">Educational model · Not for industrial sizing. Change parameters and press Power on to generate a new response.</div>
            {notice && <p className="ims-notice" role="status"><Check size={13} style={{ display: 'inline', verticalAlign: 'middle' }} /> {notice}</p>}
            {error && <p className="ims-error" role="alert">{error}</p>}
          </div>
        </aside>
      </div>

      <button type="button" className="ims-floating-assistant" title="Open simulator assistant" onClick={() => setShowAssistant((old) => !old)}><Sparkles size={22} /></button>
      {showAssistant && <div className="ims-popover"><div className="ims-modal-head"><h3>Motor learning assistant</h3><button type="button" className="ims-icon-button" onClick={() => setShowAssistant(false)}><X size={15} /></button></div><p><b>Slip:</b> the difference between synchronous speed and rotor speed, divided by synchronous speed.</p><p><b>Torque:</b> the electromagnetic turning effort developed by the motor. It depends on slip, voltage and the motor characteristic.</p><p><b>Starting current:</b> current drawn during acceleration. DOL starting generally has a higher inrush than reduced-voltage methods.</p><p><b>V/Hz:</b> a useful educational indicator. Excessive volts-per-hertz can increase core flux and magnetising current.</p><p>Use the Nameplate, Conditions and Load tabs to explore how the calculated response changes.</p></div>}

      {showFeedback && <div className="ims-modal-backdrop" onClick={() => setShowFeedback(false)}><div className="ims-modal" onClick={(event) => event.stopPropagation()}><div className="ims-modal-head"><h3>Report a problem or suggestion</h3><button type="button" className="ims-icon-button" onClick={() => setShowFeedback(false)}><X size={15} /></button></div><p className="ims-tab-intro">Describe the issue. The text will be copied so you can send it through your preferred channel.</p><textarea value={feedbackText} onChange={(event) => setFeedbackText(event.target.value)} placeholder="Describe the issue or suggestion…" /><div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 12 }}><button type="button" className="ims-secondary-button" onClick={() => setShowFeedback(false)}>Cancel</button><button type="button" className="ims-primary-button" onClick={sendFeedback}>Copy feedback</button></div></div></div>}
    </main>
  );
}

