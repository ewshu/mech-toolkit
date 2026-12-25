import SegmentedControl from '@/components/SegmentedControl'

// A labelled SegmentedControl laid out like the other inputs
export default function ChoiceRow({ label, options, value, onChange }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 pt-3">
      <span className="font-sans text-[14px] text-text">{label}</span>
      <SegmentedControl label={label} options={options} value={value} onChange={onChange} />
    </div>
  )
}
