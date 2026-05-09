export interface AuthResponse {
  token: string;
  userId: number;
  name: string;
  email: string;
  level: string;
  companyId: number;
  companyName: string;
  permissions: string[];
}

export interface UserResponse {
  id: number;
  name: string;
  cpf: string;
  email: string;
  level: string;
  status: string;
  createdAt: string;
}

export interface RoutineResponse {
  id: number;
  name: string;
  projectName: string;
  projectId: number;
  creatorName: string;
  status: string;
  priority: string;
  recurring: boolean;
  recurrenceRule: string | null;
  deadline: string | null;
  createdAt: string;
  tags: string[];
  delegations: DelegationInfo[];
  actions: ActionInfo[];
}

export interface DelegationInfo {
  id: number;
  employeeName: string;
  progressStatus: string;
  progressPercentage: number;
}

export interface ActionInfo {
  id: number;
  name: string;
  completionDefinition: string;
  status: string;
}

export interface ProjectInfo {
  id: number;
  name: string;
  creatorName: string;
}
