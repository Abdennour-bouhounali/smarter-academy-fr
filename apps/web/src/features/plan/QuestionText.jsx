import ExerciseStatement from '../practice/ExerciseStatement';
import RichText from '../practice/RichText';

/**
 * A question as it was asked (the public reference the compass serves as `content`): its statement with the renderer
 * « Ma boussole » uses (`ExerciseStatement`), then its question line (`RichText`). Never an answer.
 */
export default function QuestionText({ content }) {
  const st = content?.statement;
  const q = content?.question;
  return (
    <>
      {st?.content && <ExerciseStatement content={st.content} formulas={st.formulas} />}
      {(q?.statement || q?.lead) && <RichText>{q.statement ?? q.lead}</RichText>}
    </>
  );
}
