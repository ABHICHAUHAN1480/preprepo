export type GradedAnswer={selectedKey?:string;correctKey:string;subject?:string;topic?:string};
export function scoreAnswers(answers:GradedAnswer[],correct=1,incorrect=0){
  const correctCount=answers.filter(a=>a.selectedKey===a.correctKey).length;
  const incorrectCount=answers.filter(a=>a.selectedKey && a.selectedKey!==a.correctKey).length;
  const unattempted=answers.length-correctCount-incorrectCount;
  return {score:correctCount*correct+incorrectCount*incorrect,maxScore:answers.length*correct,correct:correctCount,incorrect:incorrectCount,unattempted,negativeMarks:incorrectCount*Math.abs(Math.min(0,incorrect)),accuracy:correctCount+incorrectCount?Math.round(correctCount/(correctCount+incorrectCount)*100):0};
}
