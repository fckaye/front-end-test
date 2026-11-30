import { BarChartSquare02, CheckDone01, HomeLine, LifeBuoy01, Receipt, Settings01, Users01 } from '@untitledui/icons'
import type { NavItemType } from '@/components/application/app-navigation/config'
import { SidebarNavigationSimple } from '@/components/application/app-navigation/sidebar-navigation/sidebar-simple'
import { Badge } from '@/components/base/badges/badges'
import { ExpensesDashboard } from '@/pages/expenses-dashboard'

// Navigation is static for the demo. With a router (e.g. React Router / TanStack Router)
// `activeUrl` would come from the current location.
const navItems: NavItemType[] = [
  { label: 'Home', href: '/home', icon: HomeLine },
  { label: 'Expenses', href: '/expenses', icon: Receipt },
  {
    label: 'Approvals',
    href: '/approvals',
    icon: CheckDone01,
    badge: (
      <Badge color="gray" size="sm">
        3
      </Badge>
    ),
  },
  { label: 'Reports', href: '/reports', icon: BarChartSquare02 },
  { label: 'Team', href: '/team', icon: Users01 },
]

const footerItems: NavItemType[] = [
  { label: 'Support', href: '/support', icon: LifeBuoy01 },
  { label: 'Settings', href: '/settings', icon: Settings01 },
]

function App() {
  return (
    <div className="flex min-h-dvh flex-col bg-secondary_alt lg:flex-row">
      <SidebarNavigationSimple activeUrl="/expenses" items={navItems} footerItems={footerItems} />
      <ExpensesDashboard />
    </div>
  )
}

export default App
