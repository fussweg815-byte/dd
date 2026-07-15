export type IqResultData = {
  id: number;
  name: string;
  score: number;
  iqScore: number;
  correctAnswers: number;
  totalQuestions: number;
  timeTakenSeconds: number;
  createdAt: string;
};

export type PendingResultData = {
  name: string;
  score: number;
  iqScore: number;
  correctAnswers: number;
  totalQuestions: number;
  timeTakenSeconds: number;
};

export let latestResult: IqResultData | null = null;
export let pendingResult: PendingResultData | null = null;
export let trackerSessionKey: string = '';

export const setLatestResult = (result: IqResultData | null) => {
  latestResult = result;
};

export const setPendingResult = (result: PendingResultData | null) => {
  pendingResult = result;
};

export const setTrackerSessionKey = (key: string) => {
  trackerSessionKey = key;
};
