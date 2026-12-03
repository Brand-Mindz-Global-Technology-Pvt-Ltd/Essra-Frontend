import AccountSettings from '@/components/admin/AccountSettings';
export default function Settings() {
  return (
    <AccountSettings
      resource="settings"
      title="General Settings"
      description="Manage your store settings and preferences."
    />
  );
}
