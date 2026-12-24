import { DashboardPageHeader } from "@/components/dashboard-page-header"
import { ProfileForm } from "@/components/profile/profile-form"

export default function UserProfilePage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <DashboardPageHeader
        title="Profile"
        description="Update your photo, name, phone number and address."
      />
      <ProfileForm />
    </main>
  )
}
