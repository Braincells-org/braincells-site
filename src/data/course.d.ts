export interface ClusterOfficeNode {
  path: string;
  type: 'folder' | 'file';
  team: string;
  role: string;
}

export interface ClusterCodeBlock {
  filename: string;
  language: string;
  code: string;
}

export interface ClusterCheckpoint {
  id: string;
  label: string;
}

export interface ClusterModule {
  slug: string;
  number: string;
  department: string;
  title: string;
  summary: string;
  steps: string[];
  codeBlocks: ClusterCodeBlock[];
  trap: {
    title: string;
    explanation: string;
  };
  checkpoints: ClusterCheckpoint[];
}

export const CLUSTER_01_COURSE: {
  slug: string;
  badge: string;
  headline: string;
  tagline: string;
  subheadline: string;
  duration: string;
  officeMap: ClusterOfficeNode[];
  modules: ClusterModule[];
  finale: {
    readmeTemplate: string;
    qaChecklist: ClusterCheckpoint[];
  };
}
