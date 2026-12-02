import type { ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

export interface RouteTab {
  id: string
  label: string
  to: string
  /** Optional count shown after the label, e.g. trials logged. */
  count?: number
}

interface RouteTabsProps {
  label: string
  tabs: RouteTab[]
  selected: string
  children: ReactNode
}

/**
 * Tabs whose selection is driven by the URL. One Tab stop; arrow keys move
 * between tabs and navigate (WAI-ARIA tabs pattern via React Aria).
 */
export function RouteTabs({ label, tabs, selected, children }: RouteTabsProps) {
  const navigate = useNavigate()
  return (
    <Tabs
      selectedKey={selected}
      onSelectionChange={(key) => {
        const tab = tabs.find((t) => t.id === key)
        if (tab && tab.id !== selected) navigate(tab.to)
      }}
      className="gap-3"
    >
      <TabsList aria-label={label} variant="line" className="no-print h-9 border-b w-full justify-start rounded-none">
        {tabs.map((tab) => (
          <TabsTrigger key={tab.id} id={tab.id} className="flex-none px-3 text-sm">
            {tab.label}
            {tab.count !== undefined && (
              <span className="ml-1.5 rounded-sm bg-secondary px-1.5 text-xs font-medium text-secondary-foreground tabular-nums">
                {tab.count}
                <span className="sr-only"> logged</span>
              </span>
            )}
          </TabsTrigger>
        ))}
      </TabsList>
      {tabs.map((tab) => (
        <TabsContent key={tab.id} id={tab.id} className="text-base">
          {children}
        </TabsContent>
      ))}
    </Tabs>
  )
}
