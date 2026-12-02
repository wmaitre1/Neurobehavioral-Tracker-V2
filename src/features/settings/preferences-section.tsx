import { ChoiceGroup } from '@/components/choice-group'
import { FormField } from '@/components/form-field'
import { Section } from '@/components/section'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { setPrefs, usePrefs } from '@/lib/prefs'

export function PreferencesSection() {
  const prefs = usePrefs()
  return (
    <Section title="Preferences" description="Saved in this browser only.">
      <div className="grid gap-5 md:grid-cols-2">
        <FormField
          id="pref-clinician"
          label="Your initials"
          hint="Used for new sessions and the change history. Up to 4 letters."
        >
          <Input
            className="max-w-32 uppercase"
            maxLength={4}
            autoComplete="off"
            value={prefs.clinician}
            onChange={(e) => setPrefs({ clinician: e.target.value.replace(/[^A-Za-z]/g, '').toUpperCase() })}
          />
        </FormField>

        <ChoiceGroup
          label="Theme"
          value={prefs.theme}
          onChange={(v) => v && setPrefs({ theme: v as typeof prefs.theme })}
          options={[
            { id: 'system', label: 'Match system' },
            { id: 'light', label: 'Light' },
            { id: 'dark', label: 'Dark' },
          ]}
        />

        <ChoiceGroup
          label="Temperature unit"
          value={prefs.tempUnit}
          onChange={(v) => v && setPrefs({ tempUnit: v as 'C' | 'F' })}
          options={[
            { id: 'C', label: '°C' },
            { id: 'F', label: '°F' },
          ]}
        />

        <div className="flex flex-col gap-4">
          <Switch isSelected={prefs.shortcutsEnabled} onChange={(v) => setPrefs({ shortcutsEnabled: v })} className="gap-2">
            <span className="text-sm">
              Single-key shortcuts
              <span className="block text-xs text-muted-foreground">Number and letter keys inside a focused group.</span>
            </span>
          </Switch>
          <Switch isSelected={prefs.clearOnEndSession} onChange={(v) => setPrefs({ clearOnEndSession: v })} className="gap-2">
            <span className="text-sm">
              Shared workstation mode
              <span className="block text-xs text-muted-foreground">
                Offer to clear all local data each time you end a session.
              </span>
            </span>
          </Switch>
        </div>
      </div>
    </Section>
  )
}
