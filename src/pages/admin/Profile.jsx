import AccountSettings from '@/components/admin/AccountSettings';
export default function Profile() {
  return (
    <AccountSettings
      resource="profile"
      title="Profile Details"
      description="Update your administrator information."
    />
  );
}
