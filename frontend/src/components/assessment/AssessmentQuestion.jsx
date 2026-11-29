export default function AssessmentQuestion({ item, selected, onSelect }) {
  return (
    <fieldset className="question">
      <legend>{item.question}</legend>
      {item.options.map((option, i) => (
        <label key={option} className={`option ${selected === i ? 'checked' : ''}`}>
          <input type="radio" name={item.id} checked={selected === i} onChange={() => onSelect(i)} />
          <span>{option}</span>
        </label>
      ))}
    </fieldset>
  )
}
