import InputField from '@/components/InputField'

// One input from a calculator's spec, wired to its state. `state` comes from useCalculatorState.
export default function Field({ name, spec, state, error, equivalent }) {
  const { label, quantity, hint } = spec.fields[name]
  return (
    <InputField
      label={label}
      field={state.fields[name]}
      quantity={quantity}
      error={error}
      hint={hint}
      equivalent={equivalent}
      onText={(text) => state.setText(name, text)}
      onUnit={(unit) => state.setUnit(name, unit)}
    />
  )
}
