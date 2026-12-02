import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { AsyncButton } from '@/components/async-button'
import { Section } from '@/components/section'
import { loadSamplePatient } from './load-sample'

export function SampleDataSection() {
  const navigate = useNavigate()
  return (
    <Section
      title="Sample patient"
      description="Adds a fictional patient with 8 sessions over about four weeks, so you can try the Trends view straight away."
    >
      <AsyncButton
        variant="outline"
        pendingLabel="Adding sample…"
        onPress={async () => {
          const id = await loadSamplePatient()
          toast.success('Sample patient added')
          navigate(`/patients/${id}/trends`)
        }}
      >
        Load sample patient
      </AsyncButton>
    </Section>
  )
}
