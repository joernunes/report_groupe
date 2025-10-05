import type { Timestamp } from 'firebase/firestore';

export type Member = {
  id: string;
  nome: string;
  funcao: string;
  statusPresenca: boolean;
};

export type Rappel = {
  rappelNome: string;
  rappelDescricao: string;
};

export type Report = {
  id?: string;
  data: Timestamp;
  qtdPessoas: number;
  qtdVisitantes: number;
  nomesVisitantes: string;
  santeResponsavel: string;
  histoireResponsavel: string;
  ecoleDuSabbatResponsavel: string;
  predicationResponsavel: string;
  chanson: string;
  etudeTheme: string;
  etudeDescricao: string;
  notaGeral: string;
  ausentes: string[];
  rappels: Rappel[];
  createdAt: Timestamp;
};
