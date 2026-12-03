export type Finding = {
  id: string;
  file: string;
  lines: string;
  claim: string;
  impact: string;
  action: string;
  causeId: string;
  causeTitle: string;
};

export type CauseGroup = {
  id: string;
  title: string;
  findings: Finding[];
};
