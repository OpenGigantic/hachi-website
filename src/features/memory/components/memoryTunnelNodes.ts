export interface MemoryNode {
  id: string;
  label: string;
  angle: number;
  radius: number;
  z: number;
  kind: 'verified' | 'quarantine';
  fresh: boolean;
}

export interface TunnelRenderState {
  width: number;
  height: number;
  depth: number;
  time: number;
  waveProgress: number;
  nodes: readonly MemoryNode[];
  reducedMotion: boolean;
}

export const RIB_COUNT = 16;
export const RIB_SPACING = 1.4;
export const TUNNEL_SPAN = RIB_COUNT * RIB_SPACING;

export const INITIAL_NODES: readonly MemoryNode[] = [
  {
    id: 'n1',
    label: 'profile.og',
    angle: 0.5,
    radius: 1.15,
    z: 3.1,
    kind: 'verified',
    fresh: false,
  },
  {
    id: 'n2',
    label: 'workspace-paths.og',
    angle: 2.3,
    radius: 1.3,
    z: 6.4,
    kind: 'verified',
    fresh: false,
  },
  {
    id: 'n3',
    label: 'quarantine-01.og',
    angle: 3.9,
    radius: 1.05,
    z: 8.8,
    kind: 'quarantine',
    fresh: false,
  },
  {
    id: 'n4',
    label: 'release-checklist.og',
    angle: 5.2,
    radius: 1.25,
    z: 12.2,
    kind: 'verified',
    fresh: false,
  },
  {
    id: 'n5',
    label: 'quarantine-02.og',
    angle: 1.2,
    radius: 1.1,
    z: 15.6,
    kind: 'quarantine',
    fresh: false,
  },
  {
    id: 'n6',
    label: 'episodic-04-18.og',
    angle: 4.5,
    radius: 1.3,
    z: 18.9,
    kind: 'verified',
    fresh: false,
  },
];
